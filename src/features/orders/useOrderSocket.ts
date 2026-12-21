import { SOCKET_EVENTS } from '@marcml10/shared-contracts'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { io } from 'socket.io-client'
import { getAccessToken, SOCKET_URL } from '../../api/client.ts'

export function useQueueSocket(enabled: boolean): void {
  const qc = useQueryClient()

  useEffect(() => {
    if (!enabled) return
    const token = getAccessToken()
    if (!token) return

    const socket = io(SOCKET_URL, { auth: { token }, withCredentials: true })
    const invalidateQueue = () => {
      void qc.invalidateQueries({ queryKey: ['orders-queue'] })
    }

    socket.on(SOCKET_EVENTS.ORDER_CREATED, invalidateQueue)
    socket.on(SOCKET_EVENTS.ORDER_STATUS_CHANGED, invalidateQueue)
    socket.on(SOCKET_EVENTS.ORDER_SUBSTITUTION_RESOLVED, invalidateQueue)
    socket.on(SOCKET_EVENTS.PAYMENT_UPDATED, invalidateQueue)

    return () => {
      socket.disconnect()
    }
  }, [enabled, qc])
}

export function useOrderDetailSocket(orderId: string | undefined): void {
  const qc = useQueryClient()

  useEffect(() => {
    if (!orderId) return
    const token = getAccessToken()
    if (!token) return

    const socket = io(SOCKET_URL, { auth: { token }, withCredentials: true })
    const onConnect = () => {
      socket.emit('room:join_order', orderId)
    }
    const invalidateOrder = () => {
      void qc.invalidateQueries({ queryKey: ['staff-order', orderId] })
    }

    socket.on('connect', onConnect)
    socket.on(SOCKET_EVENTS.ORDER_STATUS_CHANGED, invalidateOrder)
    socket.on(SOCKET_EVENTS.ORDER_SUBSTITUTION_RESOLVED, invalidateOrder)
    socket.on(SOCKET_EVENTS.PAYMENT_UPDATED, invalidateOrder)

    return () => {
      socket.emit('room:leave_order', orderId)
      socket.disconnect()
    }
  }, [orderId, qc])
}
