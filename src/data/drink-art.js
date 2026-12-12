const commons = (file, width = 520) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${width}`

const photos = {
  orange: { src: commons('Glass of orange juice.jpeg'), author: 'Grandmaster Huon', license: 'CC0 1.0', page: 'https://commons.wikimedia.org/wiki/File:Glass_of_orange_juice.jpeg' },
  strawberry: { src: commons('Glass of strawberry juice 20180815.jpg'), author: 'Santeri Viinamäki', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Glass_of_strawberry_juice_20180815.jpg' },
  mango: { src: commons('Mango juice.JPG'), author: 'Vyom25', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Mango_juice.JPG' },
  soursop: { src: commons('Guanábana juice.jpg'), author: 'Spideog', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Guan%C3%A1bana_juice.jpg' },
}

const beerPhotos = {
  'Águila Original': { file: 'Águila beer, Colombia.jpg', author: 'Bernard Gagnon', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Águila_beer,_Colombia.jpg' },
  'Águila Light': { file: 'Botella-de-aguila-light-cerveza-colombiana.png', author: 'Bavaria', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Botella-de-aguila-light-cerveza-colombiana.png' },
  Bretana: { file: 'Postobon.soda.jpeg', author: 'Wikimedia Commons', license: 'CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Postobon.soda.jpeg', note: 'Imagen referencial de soda; Bretaña es una soda, no una cerveza.' },
  Stella: { file: 'Stella Artois bottle.jpg', author: 'Kimjon12', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Stella_Artois_bottle.jpg' },
  'Club Colombia': { file: 'Cerveza Club Colombia.jpg', author: 'TitiNicola', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Cerveza_Club_Colombia.jpg' },
  'Cola & Pola': { file: 'Glass of Beer.jpg', author: 'Kristofer2', license: 'Dominio público', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', page: 'https://commons.wikimedia.org/wiki/File:Glass_of_Beer.jpg', note: 'Imagen referencial; no corresponde a la botella de Cola & Pola.' },
  Coronita: { file: "Corona's bottle.jpg", author: 'Nicholas Gemini', license: 'CC BY-SA 3.0', page: "https://commons.wikimedia.org/wiki/File:Corona's_bottle.jpg" },
  'Costeñita': { file: 'Botella-costenita-cerveza-colombiana.png', author: 'Bavaria', license: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:Botella-costenita-cerveza-colombiana.png' },
  Poker: { file: 'Cerveza Poker.jpeg', author: 'Xemenendura', license: 'CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Cerveza_Poker.jpeg' },
  Heineken: { file: 'Heineken Bottle.jpg', author: 'Uttamstef12', license: 'CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Heineken_Bottle.jpg' },
  Andina: { file: 'Cerveza Andina.jpg', author: 'Wikimedia Commons', license: 'Consulta la ficha de la imagen', licenseUrl: 'https://commons.wikimedia.org/wiki/File:Cerveza_Andina.jpg', page: 'https://commons.wikimedia.org/wiki/File:Cerveza_Andina.jpg' },
  Budweiser: { file: 'Budweiser bottle.jpg', author: 'Nicholas Gemini', license: 'CC BY-SA 3.0', page: 'https://commons.wikimedia.org/wiki/File:Budweiser_bottle.jpg' },
}

for (const photo of Object.values(beerPhotos)) {
  photo.src = commons(photo.file, 640)
  photo.licenseUrl ||= `https://creativecommons.org/licenses/${photo.license.toLowerCase().replace('cc by-sa ', 'by-sa/').replaceAll(' ', '-')}/`
}

export function juicePhoto(name) {
  const lower = name.toLocaleLowerCase('es')
  if (lower.includes('fresa')) return photos.strawberry
  if (lower.includes('guan')) return photos.soursop
  if (lower.includes('mango')) return photos.mango
  if (lower.includes('naranja')) return photos.orange
  if (lower.includes('corozo')) return photos.strawberry
  if (lower.includes('mora')) return photos.strawberry
  if (lower.includes('mandarina') || lower.includes('cereza')) return photos.orange
  if (lower.includes('piña') || lower.includes('lulo') || lower.includes('maracuyá') || lower.includes('níspero') || lower.includes('zapote')) return photos.mango
  if (lower.includes('coco') || lower.includes('hierbabuena')) return photos.soursop
  if (lower.includes('milo')) return photos.mango
  return photos.orange
}

export function beerPhoto(name) { return beerPhotos[name] || beerPhotos['Águila Original'] }
