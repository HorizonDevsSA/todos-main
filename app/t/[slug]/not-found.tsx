import Link from "next/link"
import { FileQuestion } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <FileQuestion className="size-12 text-muted-foreground/60" />
      <h1 className="mt-4 text-2xl font-bold">Task not found</h1>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        This share link is invalid, or the task has been deleted.
      </p>
      <Link href="/" className="mt-6">
        <Button variant="outline">Go to Tasks</Button>
      </Link>
    </div>
  )
}
