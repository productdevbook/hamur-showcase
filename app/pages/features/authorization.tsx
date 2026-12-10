import { isHamurError } from "hamur/app"
import { useAsyncData } from "@hamur/adapter-react"
import { Check, X } from "lucide-react"
import { useState } from "react"
import { actAs, editRecipe, recipeRights } from "#server"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

function Mark({ ok }: { ok: boolean }) {
  return ok ? <Check aria-label="allowed" className="size-4 text-emerald-600 dark:text-emerald-400" /> : <X aria-label="denied" className="size-4 text-muted-foreground/60" />
}

function Rights() {
  const { data, refresh } = useAsyncData(recipeRights)
  const [answer, setAnswer] = useState("")
  async function become(who: "ada" | "linus" | "grace" | "nobody") {
    await actAs({ who })
    setAnswer("")
    await refresh()
  }
  async function tryEdit(id: string, title: string) {
    try {
      await editRecipe({ id })
      setAnswer(`Edit ${title}: 200, the handler ran`)
    } catch (error) {
      setAnswer(`Edit ${title}: ${isHamurError(error) ? error.status : "error"}, the handler never ran`)
    }
  }
  const who = data?.who ?? "nobody"
  return <Demo className="grid gap-4">
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Act as">
      {[...(data?.people ?? []), { id: "nobody", name: "Nobody", role: "signed out" }].map((person) => <Button key={person.id} size="sm" variant={who === person.id ? "default" : "outline"} className="h-auto py-1 text-xs" onClick={() => void become(person.id as "ada")}>
        {person.name} <span className="opacity-60">{person.role}</span>
      </Button>)}
    </div>
    <table className="w-full text-left text-sm">
      <thead className="text-xs text-muted-foreground"><tr><th className="pb-2 font-normal">Recipe</th><th className="pb-2 font-normal">Owner</th><th className="pb-2 text-center font-normal">view</th><th className="pb-2 text-center font-normal">edit</th><th className="pb-2" /></tr></thead>
      <tbody>{data?.recipes.map((recipe) => <tr key={recipe.id} className="border-t">
        <td className="py-1.5">{recipe.title}{recipe.secret && <span className="ml-1.5 rounded-full border px-1.5 text-[11px] text-muted-foreground">secret</span>}</td>
        <td className="py-1.5 text-muted-foreground">{recipe.owner}</td>
        <td className="py-1.5"><span className="flex justify-center"><Mark ok={recipe.view} /></span></td>
        <td className="py-1.5"><span className="flex justify-center"><Mark ok={recipe.edit} /></span></td>
        <td className="py-1.5 text-right"><Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => void tryEdit(recipe.id, recipe.title)}>Try edit</Button></td>
      </tr>)}</tbody>
    </table>
    {answer && <p className="m-0 text-sm animate-in fade-in" aria-live="polite">{answer}</p>}
  </Demo>
}

export default function AuthorizationDemo() {
  return <FeaturePage slug="authorization">
    <Section title="Who may do what">
      <Rights />
      <Prose><p>Ada is the head baker and may do anything. Linus and Grace may view the public recipes and edit their own. Grace's recipe is secret: a <code>forbid</code> beats her owner permit, so only the head baker edits it. Signed out, every check is a <code>401</code>.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/policies/recipes.cedar">{`
@id("owner")
permit (principal is User, action, resource is Recipe)
when { resource.owner == principal };

@id("head-baker")
permit (principal in Role::"head", action, resource is Recipe);

@id("secret-locked")
forbid (principal, action == Action::"edit", resource is Recipe)
when { resource.secret }
unless { principal in Role::"head" };`}</Code>
      <Code file="server/policies/schema.cedarschema">{`
entity Role;
entity User in [Role];
entity Recipe { owner: User, secret: Bool };
action view, edit appliesTo { principal: [User], resource: [Recipe] };`}</Code>
      <Code file="server/authz-demo.ts">{`
export const editRecipe = defineHandler({
  input: z.object({ id: z.string() }),
  authorize: { action: "edit", resource: (input) => ({ type: "Recipe", id: input.id }) },
  handler: ({ id }) => ({ edited: id }),
})

const [view, edit] = await Promise.all([canEach(event, "view", refs), canEach(event, "edit", refs)])`}</Code>
    </Section>
  </FeaturePage>
}
