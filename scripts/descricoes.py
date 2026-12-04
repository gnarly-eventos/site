#!/usr/bin/env python3
"""Lê as descrições atuais do Sympla (branch sympla-descricoes, arquivo atuais.json) e separa, de cada uma,
o que é próprio do evento (introdução, casa, preços, open bar, regras). O que é padrão (aniversariante, taxa,
documento, cancelamento, imagem) sai daqui e entra pelo texto padrão da página descricoes/index.html.
Uso: python3 scripts/descricoes.py atuais.json  ->  grava descricoes/intros.json
Só processa descrição ainda no formato antigo (sem o título "A CASA" do formato novo)."""
import json, re, sys, html, pathlib
from html.parser import HTMLParser

FORA = [r"^aniversariantes", r"esse ingresso é intransferível", r"^desconto válido apenas", r"^pol[ií]tica de cancelamentos",
 r"^após adquirido", r"pol[ií]tica de reembolso", r"obrigat[óo]ria a apresenta", r"^todos (os )?ingressos possuem taxa", r"sympla cobra taxas",
 r"cada pessoa deve poss?ui", r"^(segunda|terça|quarta|quinta|sexta|s[áa]bado|domingo)\b.*\d{2}/\d{2}/\d{4}", r"^\d{1,2}h às \d",
 r"^(r\.|rua|av\.?|avenida:?|alameda|al\.)\s.*\d", r"^(augusta hi-fi|nuvem) - ", r"evento (somente|apenas) para maiores", r"^aviso\b",
 r"^ao adquirir", r"^uso de imagem", r"^não fornecimento", r"^esta autorização", r"^pol[ií]tica de entrega", r"^caso você não deseje ter sua imagem",
 r"^n[óo]s reservamos"]
CASA = r"o local:|climatizad|chapelaria|guarda-volumes|metr[ôo]|local possui|estacionamento"
ENTRADA = r"^entrada até|não aceitamos cheques|respeite geral|revenda"

class Limpa(HTMLParser):
    """mantém só negrito, itálico, sublinhado e links; fecha o que ficar aberto"""
    def __init__(s): super().__init__(convert_charrefs=True); s.o=[]; s.p=[]
    def handle_starttag(s,t,a):
        t={"b":"strong","i":"em"}.get(t,t)
        if t in("strong","em","u"): s.o.append("<%s>"%t); s.p.append(t)
        elif t=="a":
            h=dict(a).get("href") or ""
            if h.startswith("http"): s.o.append('<a href="%s">'%html.escape(h,True)); s.p.append("a")
    def handle_endtag(s,t):
        t={"b":"strong","i":"em"}.get(t,t)
        if t in s.p:
            while s.p:
                x=s.p.pop(); s.o.append("</%s>"%x)
                if x==t: break
    def handle_data(s,d): s.o.append(html.escape(d,False))
    def fim(s):
        while s.p: s.o.append("</%s>"%s.p.pop())
        r="".join(s.o)
        for _ in range(3): r=re.sub(r"<(strong|em|u)>(\s*)</\1>",r"\2",r)
        return re.sub(r"\s+"," ",r).strip()

def linhas(h):
    h=re.sub(r"<br\s*/?>|</p>|</div>","\n",h or "")
    out=[]
    for l in h.split("\n"):
        p=Limpa(); p.feed(l); l=p.fim()
        t=re.sub(r"<[^>]+>","",l); t=html.unescape(t).strip()
        if not t.strip("▃ *•●-_"): out.append(("---","") if "▃" in t else None); continue
        l=re.sub(r"^((?:<[^>]+>)*)\s*[●•]\s*",r"\1",l)
        out.append((l,re.sub(r"^[●•\s]+","",t)))
    return out

def separa(desc):
    r={"antes":[],"casa":[],"ingressos":[],"entrada":[]}; depois=False; vistos=set()
    for it in linhas(desc):
        if it is None: continue
        l,t=it
        if l=="---": depois=True; continue
        tl=t.lower()
        if any(re.search(x,tl) for x in FORA): continue
        ch=re.sub(r"\W+","",tl)
        if ch in vistos: continue
        vistos.add(ch)
        if re.search(CASA,tl) and (depois or len(t)<60):
            l=re.sub(r"^((?:<[^>]+>)*)\s*O LOCAL:?\s*((?:</[^>]+>)*)\s*",r"",l,flags=re.I); r["casa"].append(l)
        elif re.search(ENTRADA,tl): r["entrada"].append(l)
        elif depois: r["ingressos"].append(l)
        else: r["antes"].append(l)
    return r

if __name__=="__main__":
    d=json.load(open(sys.argv[1])); raiz=pathlib.Path(__file__).resolve().parent.parent
    arq=raiz/"descricoes"/"intros.json"; atual=json.load(open(arq)) if arq.exists() else {}
    evs=atual.get("eventos",{})
    for e in d["eventos"]:
        if not e.get("descricao") or "A CASA</" in e["descricao"]: continue
        evs[e["id"]]=dict(nome=e["nome"],**separa(e["descricao"]))
    json.dump({"_como_usar":"Parte própria de cada evento, tirada da descrição que já estava no Sympla por scripts/descricoes.py. Pode ser editada à mão. Chave = id do evento. antes = introdução; casa, ingressos, entrada = linhas que entram nesses blocos antes das linhas padrão.","eventos":evs},open(arq,"w"),ensure_ascii=False,indent=1)
    print(len(evs),"eventos")
