import { createFileRoute, notFound } from "@tanstack/react-router"
import { loadHandbookBundle } from "@/lib/content"
import { ArticleReader } from "@/views/ArticleReader"
import { NotFound } from "@/views/NotFound"

export const Route = createFileRoute("/$hb/a/$articleId")({
  loader: async ({ params }) => {
    const bundle = await loadHandbookBundle(params.hb)
    const article = bundle.articles.find((a) => a.id === params.articleId)
    if (!article) throw notFound()
    return { bundle, article }
  },
  component: ArticleReaderRoute,
  notFoundComponent: () => <NotFound title="Article not found" />,
})

function ArticleReaderRoute() {
  const { bundle, article } = Route.useLoaderData()
  return <ArticleReader key={article.id} bundle={bundle} article={article} />
}
