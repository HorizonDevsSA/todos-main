// Shared Todo type (API wire format) used across UI and API.
// Matches the backend schema: id, title, description, is_completed,
// created_at, updated_at, share_slug
export interface Todo {
  id: string
  title: string
  description: string | null
  is_completed: boolean
  share_slug: string
  created_at: string
  updated_at: string
}
