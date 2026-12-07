import type { BlogPost } from '../../data/blog'

const TONE: Record<string, string> = {
  'AI & Automation': 'cover--ink',
  'Design & Digital Products': 'cover--paper',
  'Business Problem Solving': 'cover--rule',
}

export default function ArticleCover({ post, large = false }: { post: BlogPost; large?: boolean }) {
  if (post.cover) {
    return (
      <div className="cover crop">
        <img src={post.cover} alt={large ? `${post.title}: cover image` : ''} width={1600} height={1000} loading={large ? 'eager' : 'lazy'} fetchPriority={large ? 'high' : 'auto'} decoding="async" />
      </div>
    )
  }
  return (
    <div aria-hidden className={`cover crop cover--gen ${TONE[post.category] ?? 'cover--paper'}`}>
      <div className="gen__art" />
      <div className="gen__in" style={{ padding: large ? 'var(--space-2xl)' : 'var(--space-lg)' }}>
        <span className="gen__cat">{post.category}</span>
        <span className="gen__title font-display" style={{ fontSize: large ? 'var(--text-display-s)' : 'var(--text-xl)' }}>{post.title}</span>
      </div>
    </div>
  )
}
