// Dados de exemplo para reutilizar o molde em outro anúncio.
const productConfig = {
  "productHash": "prod_799aedac431932fa",
  "id": "shorts-modelador-feminino-818",
  "title": "Shorts Modelador Feminino 818 de Cintura Alta",
  "shortTitle": "Shorts Modelador Feminino 818",
  "searchText": "shorts modelador 818",
  "description": "Shorts modelador feminino de cintura alta, disponível nas cores bege e preto.",
  "priceCents": 2352,
  "originalPriceCents": 5800,
  "installments": 1,
  "variantSummary": "2 cores · 2 tamanhos",
  "sizes": ["P/M", "G/GG"],
  "variants": [
    {
      "label": "Bege",
      "detail": "Bege",
      "spec": "Bege",
      "image": "images/galeria-1.jpg"
    },
    {
      "label": "Preto",
      "detail": "Preto",
      "spec": "Preto",
      "image": "images/galeria-5.jpg"
    }
  ]
}

// Mantenha de 1 a 9 entradas. Cada item contém o caminho e o texto alternativo da foto.
const productPhotos = [
  {
    "src": "images/galeria-1.jpg",
    "counterInImage": true,
    "alt": "Shorts modelador feminino nas cores bege e preto"
  },
  {
    "src": "images/galeria-2.jpg",
    "counterInImage": true,
    "alt": "Short modelador bege visto de frente e de costas"
  },
  {
    "src": "images/galeria-3.jpg",
    "counterInImage": true,
    "alt": "Tecido elástico do shorts modelador bege"
  },
  {
    "src": "images/galeria-4.jpg",
    "counterInImage": true,
    "alt": "Shorts modelador bege com recorte traseiro"
  },
  {
    "src": "images/galeria-5.jpg",
    "counterInImage": true,
    "alt": "Modelo vestindo shorts modelador preto"
  },
  {
    "src": "images/galeria-6.jpg",
    "counterInImage": true,
    "alt": "Vista lateral do shorts modelador preto"
  },
  {
    "src": "images/galeria-7.jpg",
    "counterInImage": true,
    "alt": "Detalhe da cintura do shorts modelador bege"
  },
  {
    "src": "images/galeria-8.jpg",
    "counterInImage": true,
    "alt": "Detalhe franzido na parte traseira do shorts modelador bege"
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

