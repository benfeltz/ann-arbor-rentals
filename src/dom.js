export function el(tag, className, ...children) {
  const node = document.createElement(tag)
  if (className) node.className = className
  node.append(...children)
  return node
}

export function link(href, text) {
  const a = el('a', '', text)
  a.href = href
  a.rel = 'noopener'
  return a
}
