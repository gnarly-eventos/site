/* Grupos de WhatsApp das festas da Gnarly. Lista única: as páginas das festas e a página /grupos/ leem daqui.
   c = nome que aparece; u = final do link (chat.whatsapp.com/...); b = outros nomes de cidade que caem no mesmo grupo;
   geral:true = grupo do Brasil todo (aparece primeiro); especial:true = grupo de edição especial (só na ANTR, por último).
   Nostalgias 2000 usa os grupos da ANTR, menos os especiais. */
window.GNARLY_GRUPOS={
antr:[
  {c:"Americana",u:"BFALQxZq1IV0bZ815Z2nbO"},
  {c:"Baixada Santista",u:"JWJkebYv5wVJ8J8bDMX3Pz",b:["santos","sao vicente","guaruja","praia grande"]},
  {c:"Balneário Camboriú",u:"DX1QBRuppqHGS0pVOS0RBr"},
  {c:"Belém",u:"DUeB3BBgyaK3VB4AUZ6hTI"},
  {c:"Belo Horizonte",u:"C03DYVbWFGA7GcT8cLTdvK"},
  {c:"Brasília",u:"DXGfxS2KDBt55b2iGboIqY"},
  {c:"Campinas",u:"HjDTizyopJU5d9yORZQIc1"},
  {c:"Curitiba",u:"Cysygm3NUmlIXIJ5xm0nzG"},
  {c:"Florianópolis",u:"C37W4jXDsgUDftx05MpIEC"},
  {c:"Fortaleza",u:"GH9I9d8MQ3VCQ0CCLYN8XJ"},
  {c:"Goiânia",u:"HDKonDPElGS0ef3zFKLzc0"},
  {c:"Manaus",u:"JYuVzOhm1pSH9nlcp8h8CI"},
  {c:"Maringá",u:"ETtZMIQZF4qAlugEF92og3"},
  {c:"Porto Alegre",u:"FvKsdd1EHim02ppoxKDZIx"},
  {c:"Recife",u:"E8HmRrSa8ce07y1OgBKWqj"},
  {c:"Rio de Janeiro",u:"FJFXNLUJpTJ3k2hwBvVzBB"},
  {c:"Salvador",u:"CRiCLFSV0155x3KdVoYlQo"},
  {c:"São José do Rio Preto",u:"BUpcmUbRvo75XaPALjS1EM"},
  {c:"São Luís",u:"Drm8jp1NsEd74nGltVhVSY"},
  {c:"São Paulo",u:"GI06CmMvsLjJXLYwCa09Bh"},
  {c:"Vila Velha",u:"KLYH6xl9kC39vwS8IsHfHF"},
  {c:"Soy Luna & Violetta",u:"Eh8gQv7xBEZ9Yxf9S2TB0w",especial:true}
],
michael:[
  {c:"Belo Horizonte",u:"CfqGqKYxFuoGUVTOaX269L"},
  {c:"Brasília",u:"E4TLFfu37Wp2y02caruJEU"},
  {c:"Campinas",u:"GyxQwmqHEEHG0Ljb66JkS3"},
  {c:"Curitiba",u:"CjRYLGLUUN7Af4YYoof8f2"},
  {c:"Florianópolis",u:"DjJ9J1chQFw17cv7Q7zSWG"},
  {c:"Fortaleza",u:"Ipf8xyZcTuXHOvso031ndc"},
  {c:"Juiz de Fora",u:"C9K4f3cEWk7ES17dEs7dml"},
  {c:"Manaus",u:"EKtuxZWl7r70aqY54dmwHw"},
  {c:"Porto Alegre",u:"Ktb9rwsCvcB6H7wCC9f49Z"},
  {c:"Recife",u:"ED2cxJS5zBKFXlUNs1q9Gf"},
  {c:"Rio de Janeiro",u:"CSkBQ5cy8IBDxKg7LDBwoC"},
  {c:"Salvador",u:"C2zlQ2FF4hC2Twq2VJHnA2"},
  {c:"Santos",u:"BSV2hCxus1pLBxolZafDXV",b:["sao vicente","guaruja","praia grande","baixada santista"]},
  {c:"São José do Rio Preto",u:"D3e546d3J5I5B3yJ5nWLJf"},
  {c:"São Paulo",u:"G8NoAuy5HdNL7E08ZUhoQq"},
  {c:"Vila Velha",u:"JX4HmbvkQonGQvDnjB1AdS"},
  {c:"Grupo Brasil",u:"BpUsRfQQPZaKUlUPTiAaH0",geral:true}
],
lovatic:[
  {c:"Grupo geral",u:"HiHO7pa8foBBN3knsBuvw3",geral:true}
],
harry:[
  {c:"Grupo geral",u:"Jjqy4giDxttGitmUuWB4I5",geral:true}
]
};
window.GNARLY_GRUPOS.nostalgias=window.GNARLY_GRUPOS.antr.filter(function(g){return !g.especial});
