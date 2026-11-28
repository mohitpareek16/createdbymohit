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
    <div aria-hidden className={`cover crop ${TONE[post.category] ?? 'cover--paper'}`}>
      <div style={{ position: 'absolute', inset: 0, padding: large ? 'var(--space-2xl)' : 'var(--space-lg)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 'var(--text-sm)', opacity: 0.75 }}>{post.category}</span>
        <span className="font-display" style={{ fontSize: large ? 'var(--text-display-s)' : 'var(--text-xl)', lineHeight: 1.02, maxWidth: '18ch' }}>{post.title}</span>
      </div>
    </div>
  )
}
