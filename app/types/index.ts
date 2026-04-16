export interface User {
  id: string
  email: string
  name: string
  password?: string
  avatar?: string
  birthday?: string
  preferences?: {
    interests: string[]
    sizes: Record<string, string>
    favoriteColors: string[]
    allergies: string[]
  }
  settings?: {
    notifications: {
      bookings: boolean
      friendRequests: boolean
      events: boolean
    }
    privacy: {
      profileVisibility: 'public' | 'friends' | 'private'
      showBirthday: boolean
    }
  }
  createdAt?: string
}
export interface WishItem {
  id: string
  name: string
  link?: string
  price?: number
  description?: string
  image?: string
  bookedBy?: string
  bookedByName?: string
  anonymous?: boolean
  priority?: 'high' | 'medium' | 'low'
}
export interface Wishlist {
  id: string
  userId: string
  name: string
  description?: string
  type: 'regular' | 'collective'
  privacy: 'public' | 'friends' | 'private'
  anonymousBooking: boolean
  items: WishItem[]
  createdAt: string
  eventDate?: string
}
export interface Booking {
  id: string
  wishlistId: string
  wishlistName: string
  itemId: string
  itemName: string
  itemImage?: string
  ownerId: string
  ownerName: string
  anonymous: boolean
  createdAt: string
}
export interface Friend {
  id: string
  name: string
  email: string
  avatar?: string
  birthday?: string
  status: 'pending' | 'accepted'
}
export interface Event {
  id: string
  title: string
  date: string
  type: 'birthday' | 'custom'
  friendId?: string
}
export interface Notification {
  id: string
  type: 'booking' | 'friend_request' | 'event'
  message: string
  read: boolean
  createdAt: string
}