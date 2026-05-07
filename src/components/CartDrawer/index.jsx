import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

import {
  clearCart,
  closeCart,
  removeItem,
  selectCartIsOpen,
  selectCartItems,
  selectCartTotal,
} from '../../store/cartSlice'
import { CHECKOUT_URL, formatPrice } from '../../utils/api'
import {
  ActionButton,
  ButtonGroup,
  ConfirmationText,
  Drawer,
  EmptyMessage,
  ErrorMessage,
  Field,
  FieldGroup,
  Footer,
  Form,
  Input,
  Item,
  ItemImage,
  ItemInfo,
  ItemName,
  ItemPrice,
  ItemQuantity,
  Items,
  Label,
  Overlay,
  RemoveButton,
  Title,
  Total,
  TotalLabel,
  TotalValue,
} from './styles'

const initialDelivery = {
  receiver: '',
  address: '',
  city: '',
  zipCode: '',
  number: '',
  complement: '',
}

const initialPayment = {
  card: '',
  number: '',
  code: '',
  month: '',
  year: '',
}

const TrashIcon = () => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 16 16">
    <path d="M6 2h4l1 1h3v2H2V3h3l1-1Z" />
    <path d="M4 6h10l-.7 8.2c-.1 1-1 1.8-2 1.8H6.7c-1 0-1.9-.8-2-1.8L4 6Zm3 2v6h1V8H7Zm3 0v6h1V8h-1Z" />
  </svg>
)

const flattenProducts = (items) =>
  items.flatMap((item) =>
    Array.from({ length: item.quantity }, () => ({
      id: item.id,
      price: item.price,
    })),
  )

const onlyDigits = (value) => value.replace(/\D/g, '')

const CartDrawer = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const isOpen = useSelector(selectCartIsOpen)
  const items = useSelector(selectCartItems)
  const total = useSelector(selectCartTotal)
  const [step, setStep] = useState('cart')
  const [delivery, setDelivery] = useState(initialDelivery)
  const [payment, setPayment] = useState(initialPayment)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderId, setOrderId] = useState('')

  if (!isOpen) return null

  const closeDrawer = () => {
    dispatch(closeCart())
    if (step !== 'success') {
      setError('')
    }
  }

  const updateDelivery = (field, value) => {
    setDelivery((current) => ({ ...current, [field]: value }))
  }

  const updatePayment = (field, value) => {
    setPayment((current) => ({ ...current, [field]: value }))
  }

  const goToDelivery = () => {
    setError('')
    setStep('delivery')
  }

  const goToPayment = (event) => {
    event.preventDefault()
    const requiredFields = ['receiver', 'address', 'city', 'zipCode', 'number']
    const hasMissingFields = requiredFields.some((field) => !delivery[field].trim())

    if (hasMissingFields) {
      setError('Preencha todos os campos obrigatórios.')
      return
    }

    setError('')
    setStep('payment')
  }

  const finishPayment = async (event) => {
    event.preventDefault()
    const requiredFields = ['card', 'number', 'code', 'month', 'year']
    const hasMissingFields = requiredFields.some((field) => !payment[field].trim())

    if (hasMissingFields) {
      setError('Preencha todos os campos obrigatórios.')
      return
    }

    setError('')
    setIsSubmitting(true)

    try {
      const response = await fetch(CHECKOUT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          products: flattenProducts(items),
          delivery: {
            receiver: delivery.receiver,
            address: delivery.address,
            city: delivery.city,
            zipCode: onlyDigits(delivery.zipCode),
            number: delivery.number,
            complement: delivery.complement,
          },
          payment: {
            card: payment.card,
            number: onlyDigits(payment.number),
            expires: {
              month: Number(payment.month),
              year: Number(payment.year),
            },
            code: Number(payment.code),
          },
        }),
      })

      if (!response.ok) {
        throw new Error('Não foi possível finalizar o pagamento. Tente novamente.')
      }

      const data = await response.json()
      setOrderId(data.order?.id || data.orderId || data.id || '')
      setStep('success')
    } catch (err) {
      setError(err.message || 'Erro de conexão. Tente novamente.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const concludeOrder = () => {
    dispatch(clearCart())
    dispatch(closeCart())
    setDelivery(initialDelivery)
    setPayment(initialPayment)
    setError('')
    setOrderId('')
    setStep('cart')
    navigate('/')
  }

  return (
    <Overlay onClick={closeDrawer}>
      <Drawer role="dialog" aria-modal="true" aria-labelledby="drawer-title" onClick={(event) => event.stopPropagation()}>
        {step === 'cart' && (
          <>
            <Title id="drawer-title">Carrinho</Title>

            {items.length > 0 ? (
              <>
                <Items>
                  {items.map((item) => (
                    <Item key={item.id}>
                      <ItemImage src={item.image} alt={item.name} />
                      <ItemInfo>
                        <ItemName>{item.name}</ItemName>
                        <ItemPrice>{formatPrice(item.price)}</ItemPrice>
                        {item.quantity > 1 && <ItemQuantity>Quantidade: {item.quantity}</ItemQuantity>}
                      </ItemInfo>
                      <RemoveButton
                        type="button"
                        aria-label={`Remover ${item.name}`}
                        onClick={() => dispatch(removeItem(item.id))}
                      >
                        <TrashIcon />
                      </RemoveButton>
                    </Item>
                  ))}
                </Items>

                <Footer>
                  <Total>
                    <TotalLabel>Valor total</TotalLabel>
                    <TotalValue>{formatPrice(total)}</TotalValue>
                  </Total>
                  <ActionButton type="button" onClick={goToDelivery}>
                    Continuar com a entrega
                  </ActionButton>
                </Footer>
              </>
            ) : (
              <EmptyMessage>Seu carrinho está vazio</EmptyMessage>
            )}
          </>
        )}

        {step === 'delivery' && (
          <Form onSubmit={goToPayment}>
            <Title id="drawer-title">Entrega</Title>
            <Field>
              <Label htmlFor="receiver">Quem irá receber</Label>
              <Input id="receiver" value={delivery.receiver} onChange={(event) => updateDelivery('receiver', event.target.value)} />
            </Field>
            <Field>
              <Label htmlFor="address">Endereço</Label>
              <Input id="address" value={delivery.address} onChange={(event) => updateDelivery('address', event.target.value)} />
            </Field>
            <Field>
              <Label htmlFor="city">Cidade</Label>
              <Input id="city" value={delivery.city} onChange={(event) => updateDelivery('city', event.target.value)} />
            </Field>
            <FieldGroup>
              <Field>
                <Label htmlFor="zipCode">CEP</Label>
                <Input id="zipCode" value={delivery.zipCode} onChange={(event) => updateDelivery('zipCode', event.target.value)} />
              </Field>
              <Field>
                <Label htmlFor="number">Número</Label>
                <Input id="number" value={delivery.number} onChange={(event) => updateDelivery('number', event.target.value)} />
              </Field>
            </FieldGroup>
            <Field>
              <Label htmlFor="complement">Complemento (opcional)</Label>
              <Input
                id="complement"
                value={delivery.complement}
                onChange={(event) => updateDelivery('complement', event.target.value)}
              />
            </Field>
            {error && <ErrorMessage>{error}</ErrorMessage>}
            <ButtonGroup>
              <ActionButton type="submit">Continuar com o pagamento</ActionButton>
              <ActionButton type="button" onClick={() => setStep('cart')}>
                Voltar para o carrinho
              </ActionButton>
            </ButtonGroup>
          </Form>
        )}

        {step === 'payment' && (
          <Form onSubmit={finishPayment}>
            <Title id="drawer-title">Pagamento - Valor a pagar {formatPrice(total)}</Title>
            <Field>
              <Label htmlFor="card">Nome no cartão</Label>
              <Input id="card" value={payment.card} onChange={(event) => updatePayment('card', event.target.value)} />
            </Field>
            <FieldGroup>
              <Field $wide>
                <Label htmlFor="cardNumber">Número do cartão</Label>
                <Input
                  id="cardNumber"
                  inputMode="numeric"
                  value={payment.number}
                  onChange={(event) => updatePayment('number', onlyDigits(event.target.value))}
                />
              </Field>
              <Field>
                <Label htmlFor="code">CVV</Label>
                <Input
                  id="code"
                  inputMode="numeric"
                  maxLength={4}
                  value={payment.code}
                  onChange={(event) => updatePayment('code', onlyDigits(event.target.value).slice(0, 4))}
                />
              </Field>
            </FieldGroup>
            <FieldGroup>
              <Field>
                <Label htmlFor="month">Mês de vencimento</Label>
                <Input
                  id="month"
                  inputMode="numeric"
                  maxLength={2}
                  value={payment.month}
                  onChange={(event) => updatePayment('month', onlyDigits(event.target.value).slice(0, 2))}
                />
              </Field>
              <Field>
                <Label htmlFor="year">Ano de vencimento</Label>
                <Input
                  id="year"
                  inputMode="numeric"
                  maxLength={4}
                  value={payment.year}
                  onChange={(event) => updatePayment('year', onlyDigits(event.target.value).slice(0, 4))}
                />
              </Field>
            </FieldGroup>
            {error && <ErrorMessage>{error}</ErrorMessage>}
            <ButtonGroup>
              <ActionButton type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Processando...' : 'Finalizar pagamento'}
              </ActionButton>
              <ActionButton type="button" disabled={isSubmitting} onClick={() => setStep('delivery')}>
                Voltar para a edição de endereço
              </ActionButton>
            </ButtonGroup>
          </Form>
        )}

        {step === 'success' && (
          <>
            <Title id="drawer-title">Pedido realizado - {orderId}</Title>
            <ConfirmationText>
              Estamos felizes em informar que seu pedido já está em processo de preparação e, em breve, será entregue
              no endereço fornecido.
            </ConfirmationText>
            <ConfirmationText>
              Gostaríamos de ressaltar que nossos entregadores não estão autorizados a realizar cobranças extras.
            </ConfirmationText>
            <ConfirmationText>
              Lembre-se da importância de higienizar as mãos após o recebimento do pedido, garantindo assim sua
              segurança e bem-estar durante a refeição.
            </ConfirmationText>
            <ConfirmationText>
              Esperamos que desfrute de uma deliciosa e agradável experiência gastronômica. Bom apetite!
            </ConfirmationText>
            <ActionButton type="button" onClick={concludeOrder}>
              Concluir
            </ActionButton>
          </>
        )}
      </Drawer>
    </Overlay>
  )
}

export default CartDrawer
