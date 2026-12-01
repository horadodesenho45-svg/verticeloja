// Dados de exemplo para reutilizar o molde em outro anúncio.
const productConfig = {
  "id": "monitor-curvo-exemplo",
  "productHash": "prod_799aedac431932fa",
  "title": "Cicatribem Clareador Dérmico 60g – Hidratante Uniformizador e Revitalizante Facial e Corporal",
  "shortTitle": "Cicatribem Clareador Dérmico",
  "searchText": "cicatribem",
  "description": "Cicatribem Clareador Dérmico 60g – Hidratante Uniformizador e Revitalizante Facial e Corporal.",
  "priceCents": 2793,
  "originalPriceCents": 11490,
  "installments": 5,
  "variants": [
    {
      "label": "Baunilha",
      "detail": "Baunilha",
      "spec": "Baunilha",
      "image": "images/monitor-referencia.jpg"
    }
  ]
}

// Mantenha de 1 a 9 entradas. Exemplo: {src: "images/monitor-01.jpg", alt: "Monitor de frente"}.
const productPhotos = [
  {
    "src": "images/galeria-1.jpg",
    "counterInImage": true,
    "alt": "Cicatribem Clareador Dérmico 60g, o clareador mais vendido do TikTok"
  },
  {
    "src": "images/galeria-2.jpg",
    "counterInImage": true,
    "alt": "Benefícios: melhora a textura, luminosidade e firmeza da pele"
  },
  {
    "src": "images/galeria-3.jpg",
    "counterInImage": true,
    "alt": "Depoimentos de clientes do Clareador Dérmico"
  },
  {
    "src": "images/galeria-4.jpg",
    "counterInImage": true,
    "alt": "Como usar o Clareador Dérmico"
  },
  {
    "src": "images/galeria-5.jpg",
    "counterInImage": true,
    "alt": "Comparativo entre Cicatribem e outros produtos"
  },
  {
    "src": "images/galeria-6.jpg",
    "counterInImage": true,
    "alt": "Composição do Clareador Dérmico"
  }
]


// Preencha src com o arquivo original ou uma URL direta de vídeo.
const creatorVideos = [
  {
    "title": "Felipe Lauge",
    "poster": "images/criador-1.jpg",
    "src": ""
  },
  {
    "title": "Ferreira.Creator",
    "poster": "images/criador-2.jpg",
    "src": ""
  },
  {
    "title": "Nogueira",
    "poster": "images/criador-3.jpg",
    "src": ""
  }
]
const productVideo = {title: "Vídeo do produto", poster: "images/video-produto.jpg", src: ""}
if (typeof module !== 'undefined') module.exports = productConfig

