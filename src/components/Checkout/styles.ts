import styled from 'styled-components'
import { colors } from '../../styles'

export const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.8);
  z-index: 950;
`

export const Sidebar = styled.aside`
  position: fixed;
  right: 0;
  top: 0;
  z-index: 951;
  background-color: ${colors.primary};
  width: 100%;
  max-width: 360px;
  height: 100vh;
  overflow-y: auto;
  padding: 8px;
`

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 10px;
`

export const Title = styled.h2`
  color: ${colors.white};
  font-size: 16px;
  font-weight: 700;
  line-height: 1.35;
  margin-bottom: 8px;
`

export const Label = styled.label`
  color: ${colors.white};
  display: flex;
  flex: 1;
  flex-direction: column;
  font-size: 14px;
  font-weight: 700;
  gap: 8px;
`

export const Input = styled.input`
  background-color: ${colors.cream};
  border: 1px solid ${colors.white};
  color: ${colors.darkText};
  font-size: 14px;
  font-weight: 700;
  height: 36px;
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
  padding: 12px;
  width: 100%;

  &:disabled {
    cursor: wait;
    opacity: 0.75;
  }
`

export const SecondaryButton = styled.button`
  background: ${colors.cream};
  border: 1px solid ${colors.cream};
  color: ${colors.primary};
  cursor: pointer;
  font-size: 14px;
  font-weight: 700;
  padding: 11px;
  width: 100%;
`

export const Error = styled.p`
  color: ${colors.white};
  background-color: ${colors.primary};
  font-size: 13px;
  font-weight: 700;
  margin-top: 8px;
  padding: 8px;
`

export const Confirmation = styled.div`
  color: ${colors.white};
`

export const Text = styled.p`
  color: ${colors.white};
  font-size: 14px;
  line-height: 1.5;
  margin: 16px 0;
`
