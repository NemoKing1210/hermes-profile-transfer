import { cloneElement, isValidElement } from 'react'
import { jsx, jsxs } from 'react/jsx-runtime'
import { groupProfilesBySection } from '../lib/sections.js'

export function profileInitials(label) {
  const words = String(label || '')
    .trim()
    .split(/[\s_-]+/)
    .filter(Boolean)
  if (!words.length) return '?'
  return words
    .slice(0, 2)
    .map((word) => Array.from(word)[0] || '')
    .join('')
    .toLocaleUpperCase()
}

function avatarTone(name) {
  let hash = 0
  for (const char of String(name || '')) hash = (hash * 31 + (char.codePointAt(0) || 0)) >>> 0
  return hash % 6
}

export function ProfileAvatar({ name, displayName }) {
  const label = displayName || name || ''
  return jsx('span', {
    'aria-hidden': 'true',
    className: `hpt-avatar hpt-avatar--tone-${avatarTone(name || label)}`,
    children: profileInitials(label || name),
  })
}

export function PageIntro({ title, hint }) {
  return jsxs('header', {
    className: 'hpt-page-intro',
    children: [
      jsx('h1', { className: 'hpt-page-intro__title', children: title }, 'title'),
      hint ? jsx('p', { className: 'hpt-page-intro__hint', children: hint }, 'hint') : null,
    ].filter(Boolean),
  })
}

export function Section({ icon: Icon, title, hint, meta, aside, className, children }) {
  const hasHead = Icon || title || hint || meta || aside
  const head = hasHead
    ? jsxs(
        'div',
        {
          className: 'hpt-section__head',
          children: [
            jsx(
              'div',
              {
                className: 'hpt-section__heading',
                children: [
                  Icon || title
                    ? jsxs(
                        'div',
                        {
                          className: 'hpt-section__title-row',
                          children: [
                            Icon ? jsx(Icon, { className: 'hpt-section__icon', size: 13 }, 'icon') : null,
                            title
                              ? jsx('h2', { className: 'hpt-section__title', children: title }, 'title')
                              : null,
                          ].filter(Boolean),
                        },
                        'title-row'
                      )
                    : null,
                  hint || meta
                    ? jsxs(
                        'p',
                        {
                          className: 'hpt-section__hint',
                          children: [
                            hint ? jsx('span', { children: hint }, 'hint') : null,
                            meta
                              ? jsx('span', { className: 'hpt-section__meta', children: meta }, 'meta')
                              : null,
                          ].filter(Boolean),
                        },
                        'hint'
                      )
                    : null,
                ].filter(Boolean),
              },
              'heading'
            ),
            aside ? jsx('div', { className: 'hpt-section__aside', children: aside }, 'aside') : null,
          ].filter(Boolean),
        },
        'head'
      )
    : null
  const raw = Array.isArray(children) ? children.flat() : [children]
  const content = raw
    .filter((child) => child !== null && child !== undefined && child !== false)
    .map((child, index) =>
      isValidElement(child) ? cloneElement(child, { key: child.key ?? `content-${index}` }) : child
    )
  return jsxs('section', {
    className: `hpt-section${className ? ` ${className}` : ''}`,
    children: [head, ...content].filter(Boolean),
  })
}

export function Notice({ tone = 'info', icon: Icon, role = 'status', children }) {
  return jsxs('div', {
    className: `hpt-notice hpt-notice--${tone}`,
    role,
    children: [
      Icon ? jsx(Icon, { size: 12, className: 'hpt-notice__icon' }, 'icon') : null,
      jsx('span', { className: 'hpt-notice__body', children }, 'body'),
    ].filter(Boolean),
  })
}

export function ProfileGroupHeader({ name, count }) {
  return jsxs('div', {
    className: 'hpt-group-head',
    children: [
      jsx('span', { className: 'hpt-group-head__name', children: name }, 'name'),
      jsx('span', { className: 'hpt-group-head__count', children: count }, 'count'),
    ],
  })
}

export function ProfileGroupList({ items = [], renderItem, unassignedLabel, className = 'hpt-list' }) {
  const groups = groupProfilesBySection(items)
  const grouped = groups.some((group) => group.id)
  if (!grouped) {
    return jsx('div', { className, children: items.map(renderItem) })
  }
  return jsx('div', {
    className: 'hpt-profile-groups',
    children: groups.map((group) =>
      jsxs(
        'div',
        {
          className: 'hpt-profile-group',
          children: [
            jsx(
              ProfileGroupHeader,
              {
                count: group.items.length,
                name: group.id ? group.name : unassignedLabel,
              },
              'head'
            ),
            jsx('div', { className, children: group.items.map(renderItem) }, 'rows'),
          ],
        },
        group.key
      )
    ),
  })
}

export function CheckRow({ checked, onChange, label, description, meta, disabled, tone, name }) {
  return jsxs('label', {
    className: `hpt-checkrow${disabled ? ' hpt-checkrow--disabled' : ''}${tone ? ` hpt-checkrow--${tone}` : ''}`,
    children: [
      jsx(
        'input',
        {
          checked: Boolean(checked),
          className: 'hpt-checkbox',
          disabled: Boolean(disabled),
          name,
          onChange: (event) => onChange?.(event.target.checked),
          type: 'checkbox',
        },
        'checkbox'
      ),
      jsxs(
        'span',
        {
          className: 'hpt-checkrow__body',
          children: [
            jsx('span', { className: 'hpt-checkrow__label', children: label }, 'label'),
            description
              ? jsx('span', { className: 'hpt-checkrow__desc', children: description }, 'desc')
              : null,
          ].filter(Boolean),
        },
        'body'
      ),
      meta ? jsx('span', { className: 'hpt-checkrow__meta', children: meta }, 'meta') : null,
    ].filter(Boolean),
  })
}
