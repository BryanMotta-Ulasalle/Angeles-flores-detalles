import test from 'node:test'
import assert from 'node:assert/strict'
import { cleanQuantities,changeQuantity } from '../src/useOrder.js'
import { resolveItems,orderMessage } from '../src/content.js'

const products=[{id:'rosas',nombre:'Rosas',visible:'SI',disponible:'SI',consultar_precio:'NO',precio:'80'},{id:'tulipanes',nombre:'Tulipanes',visible:'SI',disponible:'SI',consultar_precio:'NO',precio:'200'},{id:'agotado',visible:'SI',disponible:'NO'}]
test('el mismo pedido reúne productos de distintas fichas y valida cantidades guardadas',()=>{
 let order=changeQuantity({},products,'rosas',1)
 order=cleanQuantities(JSON.parse(JSON.stringify(order)))
 order=changeQuantity(order,products,'tulipanes',1)
 order=changeQuantity(order,products,'rosas',1)
 assert.deepEqual(order,{rosas:2,tulipanes:1})
 const message=orderMessage({mensaje_inicial:'Hola'},resolveItems(order,products),{modalidad:'Delivery'})
 assert.match(message,/2 × Rosas/);assert.match(message,/1 × Tulipanes/);assert.match(message,/360/)
})
test('el carrito impide añadir agotados y mantiene el límite al cambiar de página',()=>{
 assert.deepEqual(changeQuantity({},products,'agotado',1),{})
 assert.deepEqual(changeQuantity({},products,'inexistente',1),{})
 assert.equal(changeQuantity({rosas:99},products,'rosas',1).rosas,99)
 assert.deepEqual(changeQuantity({rosas:1},products,'rosas',-1),{})
 assert.deepEqual(cleanQuantities({rosas:2,tulipanes:100,otro:-1,decimal:1.5}),{rosas:2})
 assert.deepEqual(cleanQuantities([]),{})
})
