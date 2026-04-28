import { FormEvent, useState } from 'react'
import { fecharCarrinho, limparCarrinho } from '../../store/cartSlice'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { checkoutOrder } from '../../services/api'
import * as S from './styles'

interface Props {
  isOpen: boolean
  onClose: () => void
}

type Step = 'delivery' | 'payment' | 'confirmation'

const initialDelivery = {
  receiver: '',
  address: '',
  city: '',
  zipCode: '',
  number: '',
  complement: '',
}

const initialPayment = {
  cardNumber: '',
  cardName: '',
  month: '',
  year: '',
  cvv: '',
}

const Checkout = ({ isOpen, onClose }: Props) => {
  const dispatch = useAppDispatch()
  const items = useAppSelector((state) => state.cart.items)
  const [step, setStep] = useState<Step>('delivery')
  const [delivery, setDelivery] = useState(initialDelivery)
  const [payment, setPayment] = useState(initialPayment)
  const [orderId, setOrderId] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const total = items.reduce((acc, item) => acc + item.preco * item.quantity, 0)
  const formatPrice = (value: number) => value.toFixed(2).replace('.', ',')

  const closeCheckout = () => {
    onClose()
    dispatch(fecharCarrinho())
  }

  const resetCheckout = () => {
    setStep('delivery')
    setDelivery(initialDelivery)
    setPayment(initialPayment)
    setOrderId('')
    setError('')
    closeCheckout()
  }

  const handleDeliverySubmit = (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setStep('payment')
  }

  const handlePaymentSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')

    if (items.length === 0) {
      setError('Adicione ao menos um item ao carrinho antes de concluir.')
      return
    }

    const products = items.flatMap((item) =>
      Array.from({ length: item.quantity }, () => ({
        id: item.id,
        price: item.preco,
      })),
    )

    const payload = {
      products,
      delivery: {
        receiver: delivery.receiver,
        address: {
          description: delivery.address,
          city: delivery.city,
          zipCode: delivery.zipCode,
          number: Number(delivery.number),
          complement: delivery.complement,
        },
      },
      payment: {
        card: {
          name: payment.cardName,
          number: payment.cardNumber,
          code: Number(payment.cvv),
          expires: {
            month: Number(payment.month),
            year: Number(payment.year),
          },
        },
      },
    }

    try {
      setIsSubmitting(true)
      const data = await checkoutOrder(payload)
      setOrderId(String(data.orderId ?? data.id ?? data.order ?? ''))
      dispatch(limparCarrinho())
      setStep('confirmation')
    } catch {
      setError('Não foi possível concluir o pedido. Verifique os dados e tente novamente.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <S.Overlay onClick={closeCheckout}>
      <S.Sidebar onClick={(event) => event.stopPropagation()}>
        {step === 'delivery' && (
          <S.Form onSubmit={handleDeliverySubmit}>
            <S.Title>Entrega</S.Title>
            <S.Label>
              Nome completo
              <S.Input
                required
                value={delivery.receiver}
                onChange={(event) =>
                  setDelivery({ ...delivery, receiver: event.target.value })
                }
              />
            </S.Label>
            <S.Label>
              Endereço
              <S.Input
                required
                value={delivery.address}
                onChange={(event) =>
                  setDelivery({ ...delivery, address: event.target.value })
                }
              />
            </S.Label>
            <S.Label>
              Cidade
              <S.Input
                required
                value={delivery.city}
                onChange={(event) =>
                  setDelivery({ ...delivery, city: event.target.value })
                }
              />
            </S.Label>
            <S.Row>
              <S.Label>
                CEP
                <S.Input
                  required
                  value={delivery.zipCode}
                  onChange={(event) =>
                    setDelivery({ ...delivery, zipCode: event.target.value })
                  }
                />
              </S.Label>
              <S.Label>
                Número
                <S.Input
                  required
                  type="number"
                  value={delivery.number}
                  onChange={(event) =>
                    setDelivery({ ...delivery, number: event.target.value })
                  }
                />
              </S.Label>
            </S.Row>
            <S.Label>
              Complemento (opcional)
              <S.Input
                value={delivery.complement}
                onChange={(event) =>
                  setDelivery({ ...delivery, complement: event.target.value })
                }
              />
            </S.Label>
            <S.Button type="submit">Continuar com o pagamento</S.Button>
            <S.SecondaryButton type="button" onClick={closeCheckout}>
              Voltar para o carrinho
            </S.SecondaryButton>
          </S.Form>
        )}

        {step === 'payment' && (
          <S.Form onSubmit={handlePaymentSubmit}>
            <S.Title>Pagamento - Valor a pagar R$ {formatPrice(total)}</S.Title>
            <S.Label>
              Número do cartão
              <S.Input
                required
                value={payment.cardNumber}
                onChange={(event) =>
                  setPayment({ ...payment, cardNumber: event.target.value })
                }
              />
            </S.Label>
            <S.Label>
              Nome no cartão
              <S.Input
                required
                value={payment.cardName}
                onChange={(event) =>
                  setPayment({ ...payment, cardName: event.target.value })
                }
              />
            </S.Label>
            <S.Row>
              <S.Label>
                Mês
                <S.Input
                  required
                  type="number"
                  min="1"
                  max="12"
                  value={payment.month}
                  onChange={(event) =>
                    setPayment({ ...payment, month: event.target.value })
                  }
                />
              </S.Label>
              <S.Label>
                Ano
                <S.Input
                  required
                  type="number"
                  min="2026"
                  value={payment.year}
                  onChange={(event) =>
                    setPayment({ ...payment, year: event.target.value })
                  }
                />
              </S.Label>
            </S.Row>
            <S.Label>
              CVV
              <S.Input
                required
                type="number"
                value={payment.cvv}
                onChange={(event) =>
                  setPayment({ ...payment, cvv: event.target.value })
                }
              />
            </S.Label>
            {error && <S.Error>{error}</S.Error>}
            <S.Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Enviando...' : 'Concluir pedido'}
            </S.Button>
            <S.SecondaryButton type="button" onClick={() => setStep('delivery')}>
              Voltar para a entrega
            </S.SecondaryButton>
          </S.Form>
        )}

        {step === 'confirmation' && (
          <S.Confirmation>
            <S.Title>Pedido realizado — {orderId}</S.Title>
            <S.Text>
              Estamos felizes em informar que seu pedido já está em processo de
              preparação e, em breve, será entregue no endereço fornecido.
            </S.Text>
            <S.Text>
              Gostaríamos de ressaltar que nossos entregadores não estão
              autorizados a realizar cobranças extras.
            </S.Text>
            <S.Text>
              Lembre-se da importância de higienizar as mãos após o recebimento
              do pedido, garantindo assim sua segurança e bem-estar durante a
              refeição.
            </S.Text>
            <S.Text>
              Esperamos que desfrute de uma deliciosa e agradável experiência
              gastronômica. Bom apetite!
            </S.Text>
            <S.Button type="button" onClick={resetCheckout}>
              Concluir
            </S.Button>
          </S.Confirmation>
        )}
      </S.Sidebar>
    </S.Overlay>
  )
}

export default Checkout
