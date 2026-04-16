import { defineStore } from 'pinia'
import type { Wishlist, Booking, Friend, Event, Notification } from '~/types'

export const useAppStore = defineStore('app', {
  state: () => ({
    wishlists: [] as Wishlist[],
    bookings: [] as Booking[],
    friends: [] as Friend[],
    events: [] as Event[],
    notifications: [] as Notification[],
  }),

  actions: {
    async fetchWishlists() {
      const auth = useAuthStore()
      this.wishlists = await $fetch('/api/wishlists', { headers: auth.authHeader })
    },

    async fetchWishlistById(id: string) {
      const auth = useAuthStore()
      return await $fetch(`/api/wishlists/${id}`, { headers: auth.authHeader })
    },

    async createWishlist(data: any) {
      const auth = useAuthStore()
      const newWishlist = await $fetch('/api/wishlists', {
        method: 'POST',
        body: data,
        headers: auth.authHeader,
      })
      this.wishlists.push(newWishlist)
    },

    async updateWishlist(id: string, data: any) {
      const auth = useAuthStore()
      const updated = await $fetch(`/api/wishlists/${id}`, {
        method: 'PUT',
        body: data,
        headers: auth.authHeader,
      })
      const index = this.wishlists.findIndex(w => w.id === id)
      if (index !== -1) this.wishlists[index] = updated
    },

    async deleteWishlist(id: string) {
      const auth = useAuthStore()
      await $fetch(`/api/wishlists/${id}`, { method: 'DELETE', headers: auth.authHeader })
      this.wishlists = this.wishlists.filter(w => w.id !== id)
    },

    async addWishItem(wishlistId: string, itemData: any) {
      const auth = useAuthStore()
      const newItem = await $fetch(`/api/wishlists/${wishlistId}/items`, {
        method: 'POST',
        body: itemData,
        headers: auth.authHeader,
      })
      const wishlist = this.wishlists.find(w => w.id === wishlistId)
      if (wishlist) wishlist.items.push(newItem)
    },

    async updateWishItem(wishlistId: string, itemId: string, itemData: any) {
      const auth = useAuthStore()
      const updated = await $fetch(`/api/wishlists/${wishlistId}/items/${itemId}`, {
        method: 'PUT',
        body: itemData,
        headers: auth.authHeader,
      })
      const wishlist = this.wishlists.find(w => w.id === wishlistId)
      if (wishlist) {
        const index = wishlist.items.findIndex(i => i.id === itemId)
        if (index !== -1) wishlist.items[index] = updated
      }
    },

    async deleteWishItem(wishlistId: string, itemId: string) {
      const auth = useAuthStore()
      await $fetch(`/api/wishlists/${wishlistId}/items/${itemId}`, {
        method: 'DELETE',
        headers: auth.authHeader,
      })
      const wishlist = this.wishlists.find(w => w.id === wishlistId)
      if (wishlist) {
        wishlist.items = wishlist.items.filter(i => i.id !== itemId)
      }
    },

    async bookItem(wishlistId: string, itemId: string, anonymous: boolean) {
      const auth = useAuthStore()
      await $fetch(`/api/wishlists/${wishlistId}/items/${itemId}/book`, {
        method: 'POST',
        body: { anonymous },
        headers: auth.authHeader,
      })
      await this.fetchWishlists()
      await this.fetchBookings()
    },

    async unbookItem(bookingId: string) {
      const booking = this.bookings.find(b => b.id === bookingId)
      if (!booking) return
      const auth = useAuthStore()
      await $fetch(`/api/wishlists/${booking.wishlistId}/items/${booking.itemId}/unbook`, {
        method: 'DELETE',
        headers: auth.authHeader,
      })
      await this.fetchWishlists()
      await this.fetchBookings()
    },

    async fetchBookings() {
      const auth = useAuthStore()
      this.bookings = await $fetch('/api/bookings', { headers: auth.authHeader })
    },

    async fetchFriends() {
      const auth = useAuthStore()
      this.friends = await $fetch('/api/friends', { headers: auth.authHeader })
    },

    async addFriend(email: string) {
      const auth = useAuthStore()
      await $fetch('/api/friends', {
        method: 'POST',
        body: { email },
        headers: auth.authHeader,
      })
      await this.fetchFriends()
    },

    async acceptFriend(friendId: string) {
      const auth = useAuthStore()
      await $fetch(`/api/friends/${friendId}/accept`, {
        method: 'PUT',
        headers: auth.authHeader,
      })
      await this.fetchFriends()
    },

    async removeFriend(friendId: string) {
      const auth = useAuthStore()
      await $fetch(`/api/friends/${friendId}`, {
        method: 'DELETE',
        headers: auth.authHeader,
      })
      await this.fetchFriends()
    },

    async fetchEvents() {
      const auth = useAuthStore()
      this.events = await $fetch('/api/events', { headers: auth.authHeader })
    },

    async addEvent(data: { title: string; date: string; type?: string }) {
      const auth = useAuthStore()
      const newEvent = await $fetch('/api/events', {
        method: 'POST',
        body: data,
        headers: auth.authHeader,
      })
      this.events.push(newEvent)
    },

    async deleteEvent(id: string) {
      const auth = useAuthStore()
      await $fetch(`/api/events/${id}`, { method: 'DELETE', headers: auth.authHeader })
      this.events = this.events.filter(e => e.id !== id)
    },

    async fetchNotifications() {
      const auth = useAuthStore()
      try {
        this.notifications = await $fetch('/api/notifications', { headers: auth.authHeader })
      } catch (e) {
        const stored = localStorage.getItem('wishly_notifications')
        if (stored) {
          this.notifications = JSON.parse(stored)
        } else {
          this.notifications = []
          this.saveNotifications()
        }
      }
    },

    async markNotificationRead(id: string) {
      const notif = this.notifications.find(n => n.id === id)
      if (notif) {
        notif.read = true
        this.saveNotifications()
      }
      const auth = useAuthStore()
      try {
        await $fetch(`/api/notifications/${id}/read`, {
          method: 'PUT',
          headers: auth.authHeader,
        })
      } catch (e) {}
    },

    addNotification(notification: Omit<Notification, 'id' | 'createdAt'>) {
      const newNotification: Notification = {
        ...notification,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
        createdAt: new Date().toISOString(),
      }
      this.notifications.unshift(newNotification)
      this.saveNotifications()
    },

    saveNotifications() {
      localStorage.setItem('wishly_notifications', JSON.stringify(this.notifications))
    },

    async drawSecretSanta(participantIds: string[]) {
      const auth = useAuthStore()
      
      const shuffled = [...participantIds]
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
      }

      const assignments: Record<string, string> = {}
      for (let i = 0; i < shuffled.length; i++) {
        const giver = shuffled[i]
        const receiver = shuffled[(i + 1) % shuffled.length]
        assignments[giver] = receiver
      }

      const participants = []
      const allFriends = this.friends.filter(f => f.status === 'accepted')
      const currentUser = auth.user

      for (const id of participantIds) {
        if (id === currentUser?.id) {
          participants.push({
            id: currentUser.id,
            name: currentUser.name,
            email: currentUser.email,
          })
        } else {
          const friend = allFriends.find(f => f.id === id)
          if (friend) {
            participants.push({
              id: friend.id,
              name: friend.name,
              email: friend.email,
            })
          }
        }
      }

      const gameData = {
        assignments,
        participants,
        createdAt: new Date().toISOString(),
      }
      localStorage.setItem('wishly_secret_santa', JSON.stringify(gameData))

      for (const giverId of participantIds) {
        const receiverId = assignments[giverId]
        const receiver = participants.find(p => p.id === receiverId)
        
        if (giverId === currentUser?.id) {
          this.addNotification({
            type: 'secret_santa',
            message: `🎅 Тайный Санта: вы дарите подарок для ${receiver?.name || 'участника'}`,
            read: false,
          })
        }
      }

      return { assignments, participants }
    },

    async fetchCurrentSecretSanta() {
      const stored = localStorage.getItem('wishly_secret_santa')
      if (stored) {
        try {
          return JSON.parse(stored)
        } catch (e) {
          return null
        }
      }
      return null
    },
  },
})