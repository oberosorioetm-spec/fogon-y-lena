// Transcripción de la carta compartida por Fogones & Leña.
// Descripciones y fotografías son provisionales cuando no aparecen en el impreso.
export const categories = [
  { id: 'todo', label: 'Todo' },
  { id: 'entradas', label: 'Entradas' },
  { id: 'asados', label: 'Asados' },
  { id: 'mar', label: 'Mar' },
  { id: 'tipicos', label: 'Típicos' },
  { id: 'especiales', label: 'Especiales' },
  { id: 'infantil', label: 'Infantil' },
  { id: 'adiciones', label: 'Adiciones' },
  { id: 'picar', label: 'Pa’ picar' },
  { id: 'jugos', label: 'Jugos' },
  { id: 'licores', label: 'Licores' },
]

const meatPhoto = 'https://images.unsplash.com/photo-1611171711791-b34fa42e9fc2?auto=format&fit=crop&w=560&q=75'
const grillPhoto = 'https://images.unsplash.com/photo-1520252729650-ddced2015543?auto=format&fit=crop&w=560&q=75'
const seafoodPhoto = 'https://images.unsplash.com/photo-1692742246345-c6e7f28ae345?auto=format&fit=crop&w=560&q=75'
const sidePhoto = 'https://images.unsplash.com/photo-1625937329368-9c6e55f665ba?auto=format&fit=crop&w=560&q=75'
const drinkPhoto = 'https://images.unsplash.com/photo-1592685864704-91b3d2b8c24a?auto=format&fit=crop&w=560&q=75'

const platePhotos = [
  'photo-1544025162-d76694265947', 'photo-1558030006-450675393462', 'photo-1573080496219-bb080dd4f877',
  'photo-1601050690597-df0568f70950', 'photo-1625938145744-e380515399e7', 'photo-1529692236671-f1f6cf9683ba',
  'photo-1432139555190-58524dae6a55', 'photo-1532550907401-a500c9a57435', 'photo-1544025162-d76694265947',
  'photo-1544025162-d76694265947', 'photo-1604908176997-125f25cc6f3d', 'photo-1604908176997-125f25cc6f3d',
  'photo-1604908176997-125f25cc6f3d', 'photo-1544025162-d76694265947', 'photo-1544025162-d76694265947',
  'photo-1558030006-450675393462', 'photo-1544025162-d76694265947', 'photo-1544025162-d76694265947',
  'photo-1604908176997-125f25cc6f3d', 'photo-1513442542250-854d436a73f2', 'photo-1513442542250-854d436a73f2',
  'photo-1513442542250-854d436a73f2', 'photo-1565680018434-b513d5e5fd47', 'photo-1565680018434-b513d5e5fd47',
  'photo-1565680018434-b513d5e5fd47', 'photo-1565680018434-b513d5e5fd47', 'photo-1565680018434-b513d5e5fd47',
  'photo-1565680018434-b513d5e5fd47', 'photo-1565680018434-b513d5e5fd47', 'photo-1565680018434-b513d5e5fd47',
  'photo-1519708227418-c8fd9a32b7a2', 'photo-1519708227418-c8fd9a32b7a2', 'photo-1519708227418-c8fd9a32b7a2',
  'photo-1519708227418-c8fd9a32b7a2', 'photo-1519708227418-c8fd9a32b7a2', 'photo-1519708227418-c8fd9a32b7a2',
  'photo-1519708227418-c8fd9a32b7a2', 'photo-1512621776951-a57141f2eefd', 'photo-1512621776951-a57141f2eefd',
  'photo-1547592180-85f173990554', 'photo-1547592180-85f173990554', 'photo-1547592180-85f173990554',
  'photo-1547592180-85f173990554', 'photo-1547592180-85f173990554', 'photo-1568901346375-23c9450c58cd',
  'photo-1568901346375-23c9450c58cd', 'photo-1624371414361-e670edf4898d', 'photo-1624371414361-e670edf4898d',
  'photo-1624371414361-e670edf4898d', 'photo-1624371414361-e670edf4898d', 'photo-1604908176997-125f25cc6f3d',
  'photo-1604908176997-125f25cc6f3d', 'photo-1604908176997-125f25cc6f3d', 'photo-1604908176997-125f25cc6f3d',
  'photo-1604908176997-125f25cc6f3d', 'photo-1604908176997-125f25cc6f3d', 'photo-1604908176997-125f25cc6f3d',
]
const photoForPlate = (index) => `https://images.unsplash.com/${platePhotos[index % platePhotos.length]}?auto=format&fit=crop&w=640&q=75`

const sourceItems = [
  ['Camaron Apanado', 22000, 'entradas', 'Camarón empanizado.'],
  ['Chicharrón en Trocitos', 22000, 'entradas', 'Chicharrón en trocitos.'],
  ['Chips de Plátano', 10000, 'entradas', 'Chips crujientes de plátano.'],
  ['Empanaditas', 22000, 'entradas', 'Empanaditas de la casa.'],
  ['Quibbes', 24000, 'entradas', 'Quibbes de la casa.'],
  ["D’ La Casa F&L", 30000, 'entradas', 'Trocitos de chicharrón, chorizo y patacón.'],
  ['Cañón de Cerdo', 32000, 'asados', 'Corte de cerdo a la parrilla.'],
  ['Chuleta', 30000, 'asados', 'Chuleta asada.'],
  ['Churrasco', 42000, 'asados', 'Churrasco a la parrilla.'],
  ['Costilla BBQ', 38000, 'asados', 'Costilla con salsa BBQ.'],
  ['Pechuga 300g', 32000, 'asados', 'Pechuga a la parrilla, 300 g.'],
  ['Pechuga Gratinada', 37000, 'asados', 'Pechuga gratinada.'],
  ['Pechuga en Salsa de Champiñones', 40000, 'asados', 'Acompañamiento opcional: puré de papa.'],
  ['Punta de Anca', 45000, 'asados', 'Punta de anca a la parrilla.'],
  ['Solomito', 42000, 'asados', 'Solomito a la parrilla.'],
  ['Parrillada F&L', 40000, 'asados', 'Parrillada de la casa.'],
  ['Res 200g', 27000, 'asados', 'Porción de res, 200 g.'],
  ['Cerdo 200g', 22000, 'asados', 'Porción de cerdo, 200 g.'],
  ['Pechuga 200g', 22000, 'asados', 'Porción de pechuga, 200 g.'],
  ['Bandeja Paisa', 32000, 'tipicos', 'Bandeja paisa.'],
  ['Bandeja Típica', 35000, 'tipicos', 'A elección: res, cerdo o pechuga.'],
  ['Texana Paisa', 25000, 'tipicos', 'Plato típico de la casa.'],
  ['Cóctel de Camarón', 20000, 'mar', 'Cóctel de camarón.'],
  ['Filete F&L Apanado', 32000, 'mar', 'Filete apanado.'],
  ['Filete F&L Gratinado', 34000, 'mar', 'Filete gratinado.'],
  ['Filete F&L Marinera', 40000, 'mar', 'Filete en salsa marinera.'],
  ['Filete F&L Molinera', 38000, 'mar', 'Filete a la molinera.'],
  ['Filete F&L Montecarlo', 60000, 'mar', 'Filete Montecarlo.'],
  ['Filete F&L Parmesano', 40000, 'mar', 'Filete con parmesano.'],
  ['Filete F&L Valesko', 46000, 'mar', 'Filete Valesko.'],
  ['Salmón', 48000, 'mar', 'Salmón.'],
  ['Tilapia', 38000, 'mar', 'Tilapia.'],
  ['Trucha', 36000, 'mar', 'Trucha.'],
  ['Sierra', 43000, 'mar', 'Sierra.'],
  ['Arroz de Camarón', 40000, 'mar', 'Arroz de camarón.'],
  ['Bocachico', 35000, 'mar', 'Bocachico.'],
  ['Cazuela de Mariscos', 32000, 'mar', 'Cazuela de mariscos.'],
  ['Filete de Camarón', 20000, 'mar', 'Filete de camarón.'],
  ['Ensalada César', 24000, 'adiciones', 'Ensalada César.'],
  ['Caldereta de Carnero Guisada', null, 'especiales', 'Especial de fin de semana; precio no visible.'],
  ['Mondongo Paisa', null, 'especiales', 'Especial de fin de semana; precio no visible.'],
  ['Mote de Queso Especial', null, 'especiales', 'Especial de fin de semana; precio no visible.'],
  ['Pato Guisado', null, 'especiales', 'Especial de fin de semana; precio no visible.'],
  ['Sancocho de Gallina (DOMINGO)', null, 'especiales', 'Especial de fin de semana; precio no visible.'],
  ['Ceviche de Chicharrón', 22000, 'picar', 'Ceviche de chicharrón.'],
  ['Hamburguesa F&L', 25000, 'picar', 'Hamburguesa de la casa.'],
  ['Patacón Mixto', 22000, 'picar', 'Patacón mixto.'],
  ['Patacón Ranchero', 20000, 'picar', 'Patacón ranchero.'],
  ['Patacón Tradicional', 18000, 'picar', 'Patacón tradicional.'],
  ['Media Picada F&L', 45000, 'picar', 'Media picada para compartir.'],
  ['Super Picada F&L', 80000, 'picar', 'Picada para compartir.'],
  ['Escalopines de Pollo', 20000, 'infantil', 'Escalopines de pollo.'],
  ['Choripapa', 18000, 'infantil', 'Choripapa.'],
  ['Nuggets', 19000, 'infantil', 'Nuggets.'],
  ['Pechuga con Papas a la francesa', 18000, 'infantil', 'Pechuga con papas a la francesa.'],
  ['Salchipapa', 12000, 'infantil', 'Salchipapa.'],
]

const photosByCategory = { entradas: sidePhoto, asados: meatPhoto, mar: seafoodPhoto, tipicos: grillPhoto, infantil: sidePhoto, adiciones: sidePhoto, picar: grillPhoto, especiales: meatPhoto }
const includedById = {
  'plato-6': 'Trocitos de chicharrón, chorizo y patacón.',
  'plato-13': 'Pechuga en salsa de champiñones. Puré de papa opcional.',
  'plato-21': 'La carta indica a elección: res, cerdo o pechuga.',
  'plato-23': 'La carta muestra cóctel de camarón; ingredientes adicionales por confirmar.',
  'plato-52': 'La carta indica pechuga con papas a la francesa.',
}
const detailNotes = {
  'plato-6': 'La carta especifica sus componentes.',
  'plato-13': 'Acompañamiento indicado en la carta como opcional.',
  'plato-21': 'La proteína se elige al ordenar.',
  'plato-23': 'La carta no detalla todos sus ingredientes.',
  'plato-52': 'Acompañamiento indicado en la carta.',
}

export const menuItems = sourceItems.map(([name, price, category, description], index) => ({
  id: `plato-${index + 1}`, name, price: price ?? 0, category, description,
  tag: category === 'asados' ? 'A la parrilla' : category === 'mar' ? 'Comida de mar' : 'Fogones & Leña',
  glyph: String(index + 1).padStart(2, '0'),
  image: photoForPlate(index),
  included: includedById[`plato-${index + 1}`] || 'La carta compartida no especifica los ingredientes ni acompañamientos de este plato.',
  detailNote: detailNotes[`plato-${index + 1}`] || 'Consulta al equipo los ingredientes y acompañamientos disponibles.',
  credit: 'Fotografía de referencia', pricePending: price == null,
}))

const drinks = ['Corozo', 'Fresa', 'Guanábana', 'Limonada de coco', 'Limonada de cereza', 'Limonada de hierbabuena', 'Lulo', 'Mandarina', 'Mango', 'Maracuyá', 'Milo', 'Mora', 'Naranja', 'Níspero', 'Piña', 'Zapote']
export const drinkItems = drinks.map((name, index) => ({
  id: `jugo-${index + 1}`, name, price: 0, category: 'jugos', description: 'Jugo de fruta.', tag: 'Jugo', glyph: `J${String(index + 1).padStart(2, '0')}`, image: drinkPhoto, credit: 'Fotografía de referencia', pricePending: true,
}))

export const liquorGroups = [
  { title: 'Cervezas', items: ['Águila Original', 'Águila Light', 'Bretana', 'Stella', 'Club Colombia', 'Cola & Pola', 'Coronita', 'Costeñita', 'Poker', 'Heineken', 'Andina', 'Budweiser'] },
  { title: 'Tragos y botellas', items: ['Aguardiente Antioqueño', 'Aguardiente', 'Tequila', 'Whisky', 'Vino de Verano', 'Ron Medellín'] },
  { title: 'Copa & Jarra', items: ['Mojito', 'Sangría', 'Vino de Verano'] },
]
export const menuItemsWithDrinks = [...menuItems, ...drinkItems]
export const beerItems = liquorGroups[0].items.map((name, index) => ({
  id: `cerveza-${index + 1}`, name, category: 'cervezas', price: 0, pricePending: true,
}))
export const heroPhoto = { src: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1600&q=80', credit: 'Unsplash (referencia)' }

export const formatPrice = (amount) => new Intl.NumberFormat('es-CO', {
  style: 'currency', currency: 'COP', maximumFractionDigits: 0,
}).format(amount)
