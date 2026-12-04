#!/usr/bin/env python3
"""Lê as descrições atuais do Sympla (branch sympla-descricoes, arquivo atuais.json) e separa, de cada uma,
o que é próprio do evento (introdução, casa, preços, open bar, regras). O que é padrão (aniversariante, taxa,
documento, cancelamento, imagem) sai daqui e entra pelo texto padrão da página descricoes/index.html.
Uso: python3 scripts/descricoes.py atuais.json [--refazer]  ->  grava descricoes/intros.json (sem --refazer só acrescenta evento novo)
Só processa descrição ainda no formato antigo (o formato novo já traz o link gnarly.cc/grupos)."""
import json, re, sys, html, pathlib
from html.parser import HTMLParser

FORA = [r"^aniversariantes", r"esse ingresso é intransferível", r"^desconto válido apenas", r"^pol[ií]tica de cancelamentos",
 r"^após adquirido", r"pol[ií]tica de reembolso", r"obrigat[óo]ria a apresenta", r"^todos (os )?ingressos possuem taxa", r"sympla cobra taxas",
 r"cada pessoa deve poss?ui", r"^(segunda|terça|quarta|quinta|sexta|s[áa]bado|domingo)\b.*\d{2}/\d{2}/\d{4}", r"^\d{1,2}h às \d",
 r"^(r\.|rua|av\.?|avenida:?|alameda|al\.)\s.*\d", r"^(augusta hi-fi|nuvem) - ", r"evento (somente|apenas) para maiores", r"^aviso\b",
 r"^ao adquirir", r"^uso de imagem", r"^não fornecimento", r"^esta autorização", r"^pol[ií]tica de entrega", r"^caso você não deseje ter sua imagem",
 r"^n[óo]s reservamos", r"revenda"]
CASA = r"o local:|climatizad|chapelaria|guarda-volumes|metr[ôo]|local possui|estacionamento"
ENTRADA = r"^entrada até|não aceitamos cheques|respeite geral"

class Limpa(HTMLParser):
    """mantém só negrito (inclusive o que o editor do Sympla grava como span com font-weight), itálico, sublinhado e links"""
    def __init__(s): super().__init__(convert_charrefs=True); s.o=[]; s.p=[]
    def handle_starttag(s,t,a):
        a=dict(a)
        negrito=bool(re.search(r"font-weight:\s*(700|bold)",a.get("style") or ""))
        if t=="strong": t="b"
        if t=="em": t="i"
        if t in("b","i","u"): s.o.append("<%s>"%t); s.p.append((t,t))
        elif t=="span":
            if negrito: s.o.append("<b>")
            s.p.append(("span","b" if negrito else ""))
        elif t=="a":
            h=a.get("href") or ""
            if h.startswith("http"): s.o.append('<a href="%s">'%html.escape(h,True)); s.p.append(("a","a"))
            else: s.p.append(("a",""))
    def handle_endtag(s,t):
        if t=="strong": t="b"
        if t=="em": t="i"
        if any(x[0]==t for x in s.p):
            while s.p:
                x=s.p.pop()
                if x[1]: s.o.append("</%s>"%x[1])
                if x[0]==t: break
    def handle_data(s,d): s.o.append(html.escape(d,False))
    def fim(s):
        while s.p:
            x=s.p.pop()
            if x[1]: s.o.append("</%s>"%x[1])
        r="".join(s.o).replace("\xa0"," ")
        for _ in range(3): r=re.sub(r"<(b|i|u)>(\s*)</\1>",r"\2",r)
        r=re.sub(r"</b>(\s*)<b>",r"\1",r)
        return re.sub(r"\s+"," ",r).strip()

def linhas(h):
    """devolve (html, texto) por linha; "" = linha em branco; "---" = barra separadora"""
    h=re.sub(r"<br\s*/?>|</p>|</div>","\n",h or "")
    out=[]
    for l in h.split("\n"):
        p=Limpa(); p.feed(l); l=p.fim()
        t=html.unescape(re.sub(r"<[^>]+>","",l)).strip()
        if "▃" in t: out.append(("---","")); continue
        if not t.strip("*•●-_ "): out.append(("","")); continue
        l=re.sub(r"^((?:<[^>]+>)*)\s*[●•]\s*",r"\1",l)
        out.append((l,re.sub(r"^[●•\s]+","",t)))
    return out

def arruma(l):
    """tira brancos repetidos e das pontas"""
    r=[]
    for x in l:
        if x=="" and (not r or r[-1]==""): continue
        r.append(x)
    while r and r[-1]=="": r.pop()
    return r

def separa(desc):
    r={"antes":[],"casa":[],"ingressos":[],"entrada":[],"portaria":""}; depois=False; vistos=set(); onde="antes"
    for l,t in linhas(desc):
        if l=="---": depois=True; onde="ingressos"; continue
        if l=="": r[onde].append(""); continue
        tl=t.lower()
        if any(re.search(x,tl) for x in FORA): continue
        m=re.search(r"caso tenha ingressos na hora:\s*([^.]+)",t,re.I)   # vira a frase padrão da portaria, com o valor
        if m: r["portaria"]=m.group(1).strip(); continue
        ch=re.sub(r"\W+","",tl)
        if ch in vistos: continue
        vistos.add(ch)
        if re.search(CASA,tl) and (depois or len(t)<60): onde="casa"
        elif re.search(ENTRADA,tl): onde="entrada"
        elif depois: onde="ingressos"
        else: onde="antes"
        r[onde].append(l)
    return {k:(arruma(v) if isinstance(v,list) else v) for k,v in r.items()}

if __name__=="__main__":
    d=json.load(open(sys.argv[1])); raiz=pathlib.Path(__file__).resolve().parent.parent
    arq=raiz/"descricoes"/"intros.json"; atual=json.load(open(arq)) if arq.exists() else {}
    evs=atual.get("eventos",{})
    for e in d["eventos"]:
        if not e.get("descricao") or "gnarly.cc/grupos" in e["descricao"]: continue
        if e["id"] in evs and "--refazer" not in sys.argv: continue   # não apaga o que já foi ajustado à mão
        evs[e["id"]]=dict(nome=e["nome"],**separa(e["descricao"]))
    json.dump({"_como_usar":"Parte própria de cada evento, tirada da descrição que já estava no Sympla por scripts/descricoes.py. Pode ser editada à mão. Chave = id do evento. antes = introdução; casa, ingressos, entrada = linhas que entram nesses blocos; portaria = valor na hora, se o Caio informou antes das linhas padrão.","eventos":evs},open(arq,"w"),ensure_ascii=False,indent=1)
    print(len(evs),"eventos")
