import styled from 'styled-components'
import { colors } from '../../styles'

export const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.7);
  z-index: 950;
  display: flex;
  justify-content: flex-end;
`

export const Sidebar = styled.aside`
  background-color: ${colors.primary};
  width: 360px;
  max-width: 100%;
  min-height: 100%;
  overflow-y: auto;
  padding: 32px 8px;
`

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

export const Title = styled.h2`
  color: ${colors.cream};
  font-size: 16px;
  font-weight: 700;
  line-height: 1.35;
  margin-bottom: 8px;
`

export const Label = styled.label`
  color: ${colors.cream};
  display: flex;
  flex: 1;
  flex-direction: column;
  font-size: 14px;
  font-weight: 700;
  gap: 8px;
`

export const Input = styled.input`
  background-color: ${colors.cream};
  border: 1px solid ${colors.cream};
  color: #4b4b4b;
  font-size: 14px;
  font-weight: 700;
  height: 32px;
  padding: 0 8px;
`

export const Row = styled.div`
  display: flex;
  gap: 16px;
`

export const Button = styled.button`
  background-color: ${colors.cream};
  border: none;
  color: ${colors.primary};
  cursor: pointer;
  font-size: 14px;
  font-weight: 700;
  margin-top: 16px;
  padding: 10px;
  width: 100%;

  &:disabled {
    cursor: wait;
    opacity: 0.75;
  }
`

export const SecondaryButton = styled.button`
  background: none;
  border: 2px solid ${colors.cream};
  color: ${colors.cream};
  cursor: pointer;
  font-size: 14px;
  font-weight: 700;
  padding: 9px;
  width: 100%;
`

export const Error = styled.p`
  background-color: ${colors.cream};
  color: ${colors.primary};
  font-size: 13px;
  font-weight: 700;
  margin-top: 8px;
  padding: 8px;
`

export const Confirmation = styled.div`
  color: ${colors.cream};
`

export const Text = styled.p`
  color: ${colors.cream};
  font-size: 14px;
  line-height: 1.5;
  margin: 16px 0;
`
