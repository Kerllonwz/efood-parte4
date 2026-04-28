import { Restaurant } from '../types'

const BASE_URL = 'https://api-ebac.vercel.app/api/efood'

export const fetchRestaurants = async (): Promise<Restaurant[]> => {
  const response = await fetch(`${BASE_URL}/restaurantes`)
  if (!response.ok) throw new Error('Erro ao buscar restaurantes')
  return response.json()
}

export const fetchRestaurantById = async (id: number): Promise<Restaurant | undefined> => {
  const restaurants = await fetchRestaurants()
  return restaurants.find((r) => r.id === id)
}

export const checkoutOrder = async (payload: unknown) => {
  const response = await fetch(`${BASE_URL}/checkout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error('Nao foi possivel concluir o pedido.')
  }

  return response.json()
}
