import { XCircle } from 'lucide-react'
import { citiesOf, stateOfCity } from '../lib/indiaPlaces'
import type { RequirementLocation } from '../types'
import { StateCityFields } from './StateCityFields'
import { Button } from './ui'

/** Older locations saved only a name ("Mohali"): read the city and state from it. */
export function locationParts(location: RequirementLocation) {
  const state = location.state || stateOfCity(location.city || location.name)
  const city = location.city || (citiesOf(state).includes(location.name) ? location.name : '')
  const area = city && location.name.endsWith(`, ${city}`) ? location.name.slice(0, -(city.length + 2)) : city && location.name !== city ? location.name : ''
  return { state, city, area }
}

/** The location's name: "Madhapur, Hyderabad", or just the city. */
export function locationName(area: string, city: string) {
  return area.trim() && city ? `${area.trim()}, ${city}` : area.trim() || city
}

/** One preferred location: State → City (or Other), an optional area or locality, and the pincode. */
export function LocationRow({ index, value, onChange, onRemove, canRemove }: {
  index: number
  value: RequirementLocation
  onChange: (value: RequirementLocation) => void
  onRemove: () => void
  canRemove: boolean
}) {
  const { state, city, area } = locationParts(value)
  const update = (next: { state?: string; city?: string; area?: string; pincode?: string }) => {
    const nextState = next.state ?? state
    const nextCity = next.city ?? city
    const nextArea = next.area ?? area
    onChange({ name: locationName(nextArea, nextCity), pincode: next.pincode ?? value.pincode, city: nextCity, state: nextState })
  }
  return <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
    <div className="mb-2 flex items-center justify-between"><p className="text-xs font-bold text-slate-700">Location {index + 1}</p><Button type="button" variant="ghost" size="icon" disabled={!canRemove} onClick={onRemove} aria-label={`Remove location ${index + 1}`}><XCircle size={17}/></Button></div>
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      <StateCityFields state={state} city={city} required onChange={next => update({ state: next.state, city: next.city })}/>
      <label className="field"><span>Area / locality</span><input value={area} onChange={event => update({ area: event.target.value })} placeholder="Optional, e.g. Madhapur"/></label>
      <label className="field"><span>Pincode <b>*</b></span><input value={value.pincode} onChange={event => update({ pincode: event.target.value.replace(/\D/g, '').slice(0, 6) })} placeholder="6 digits" inputMode="numeric" maxLength={6}/></label>
    </div>
  </div>
}
