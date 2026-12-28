import ArticleForm from '@/components/admin/blog/article-form'
import ArticleWorkflowPanel from '@/components/admin/blog/article-workflow-panel'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditArticlePage({ params }: PageProps) {
  const { id } = await params

  return (
    <div className="mx-auto w-full max-w-7xl">
      <ArticleForm articleId={id} />
      <ArticleWorkflowPanel articleId={id} />
    </div>
  )
}