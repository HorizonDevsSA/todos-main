// Seed: loads the steps of this project as todos.
// Docs: docs/06-seeding.md
// Run with: npm run db:seed
import { PrismaClient } from "@prisma/client"

const db = new PrismaClient()

// The build steps of the Todo application itself, used as seed content.
const projectSteps = [
  {
    title: "Scaffold the Next.js application",
    description:
      "Create the app with TypeScript, Tailwind CSS, and the App Router. Verify the dev server boots.",
  },
  {
    title: "Set up Prisma with PostgreSQL",
    description:
      "Install Prisma, define the Todo schema (id, title, description, is_completed, created_at, updated_at), and push it to the Neon database.",
  },
  {
    title: "Build the REST API",
    description:
      "Implement GET/POST /api/todos and GET/PATCH/DELETE /api/todos/:id with input validation and proper status codes.",
  },
  {
    title: "Build the task list UI",
    description:
      "Render all todos with a create form (required title, optional description), filters, and a progress bar — no full page reloads.",
  },
  {
    title: "Add inline editing",
    description:
      "Edit a todo's title and description in place with Save and Cancel controls, persisted via PATCH /api/todos/:id.",
  },
  {
    title: "Add completion toggling",
    description:
      "Toggle the checkbox on each todo to flip is_completed through the API, with optimistic UI updates.",
  },
  {
    title: "Add delete with confirmation",
    description:
      "Delete todos via DELETE /api/todos/:id, with a two-click confirmation to avoid accidents.",
  },
  {
    title: "Implement share links",
    description:
      "Give every todo a unique share slug and a public read-only page at /t/:slug, with copy-to-clipboard sharing.",
  },
  {
    title: "Seed the database",
    description:
      "Load the project steps into PostgreSQL so the app starts with meaningful content.",
  },
  {
    title: "Write documentation",
    description:
      "Document every step of the build in docs/ and write a root README with setup instructions.",
  },
  {
    title: "Record the demo video",
    description:
      "Record a 3-5 minute walkthrough covering create, edit, toggle, delete, share links, and persistence across refreshes.",
  },
  {
    title: "Publish the repository and submit",
    description:
      "Push the finished project to a public Git repository and email the submission link.",
    done: true,
  },
]

async function main() {
  // idempotent: wipe and re-seed the demo content
  await db.todo.deleteMany({})

  for (const [i, step] of projectSteps.entries()) {
    const created = await db.todo.create({
      data: {
        title: step.title,
        description: step.description,
        isCompleted: Boolean(step.done),
        createdAt: new Date(Date.now() - (projectSteps.length - i) * 3600_000),
      },
    })
    console.log(`Seeded: ${created.title}`)
  }

  console.log(`\n${projectSteps.length} todos seeded.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
