export type UserRole = "student" | "owner" | "admin"

export interface User {
  id: string
  full_name: string
  email: string
  phone: string | null
  role: UserRole
  avatar_url: string | null
  created_at: string
}

export interface HostelImage {
  id: string
  hostel_id: string
  image_url: string
  sort_order: number
}

export interface Amenity {
  id: string
  hostel_id: string
  label: string
}

export interface Hostel {
  id: string
  owner_id: string
  name: string
  description: string | null
  area: string
  address: string | null
  latitude: number | null
  longitude: number | null
  price_per_month: number
  is_approved: boolean
  is_featured: boolean
  created_at: string
  hostel_images?: HostelImage[]
  amenities?: Amenity[]
  room_types?: RoomType[]
}

export interface Message {
  id: string
  hostel_id: string
  sender_id: string
  receiver_id: string
  body: string
  is_read: boolean
  created_at: string
}

export interface Review {
  id: string
  hostel_id: string
  student_id: string
  rating: number
  comment: string | null
  created_at: string
}
export interface RoomType {
  id: string
  hostel_id: string
  name: string
  price: number
  description: string | null
  is_available: boolean
  booking_fee: number
  created_at: string
}