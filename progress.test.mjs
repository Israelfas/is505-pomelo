import {test} from 'node:test'
import assert from 'node:assert/strict'
import {usedPercent, remainingMinutes} from './progress.js'

test('El porcentaje de horas usadas se calcula sobre el presupuesto', () => {
  assert.equal(usedPercent(0, 10), 0)
  assert.equal(usedPercent(30, 10), 5)     // 30 min de 10 h
  assert.equal(usedPercent(300, 10), 50)   // 5 h de 10 h
  assert.equal(usedPercent(600, 10), 100)
  assert.equal(usedPercent(720, 10), 120)  // se puede exceder
})

test('Registrar una sesión aumenta el porcentaje usado', () => {
  const antes = usedPercent(300, 10)
  const despues = usedPercent(300 + 60, 10)
  assert.equal(despues - antes, 10)
})

test('Las horas restantes bajan con cada sesión y pueden quedar negativas', () => {
  assert.equal(remainingMinutes(0, 2), 120)
  assert.equal(remainingMinutes(90, 2), 30)
  assert.equal(remainingMinutes(150, 2), -30)
})
