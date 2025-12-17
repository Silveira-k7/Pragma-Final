# 📚 Guia de Estilos PRAGMA - Referência Rápida

## Classes Disponíveis

### Glassmorphism
```css
.glass-effect         /* Card principal com blur total */
.glass-effect-light   /* Card secundário com blur médio */
.glass-effect-hover   /* Adiciona hover effect ao glass */
```

### Sombras
```css
.shadow-glow         /* Glow azul (59, 130, 246) */
.shadow-glow-purple  /* Glow roxo (168, 85, 247) */
.shadow-elevated     /* Sombra profissional 3D */
```

### Blur
```css
.blur-sm-custom      /* 4px blur */
.blur-md-custom      /* 12px blur */
```

### Bordas
```css
.border-smooth       /* border-white/20 */
.border-accent       /* border-blue-500/30 */
```

## Padrões de Cores

### Backgrounds
- **Principal**: `from-slate-900 via-slate-800 to-slate-950`
- **Card Glass**: `bg-white/10 backdrop-blur-xl border border-white/20`
- **Input**: `bg-white/5 border border-white/20`
- **Button Hover**: `hover:bg-white/15 hover:border-white/30`

### Textos
- **Títulos**: `text-white` com gradiente
- **Secundário**: `text-slate-300`
- **Muted**: `text-slate-400`
- **Lighter**: `text-slate-200`

### Gradientes Botões
- **Azul-Roxo**: `from-blue-600 to-purple-600`
- **Verde**: `from-green-500 to-emerald-500`
- **Laranja**: `from-amber-500 to-orange-500`

## Padrões de Componentes

### Cards/Containers
```html
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  className="glass-effect shadow-elevated p-6 rounded-2xl"
>
  <!-- conteúdo -->
</motion.div>
```

### Inputs
```html
<input
  type="text"
  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
/>
```

### Botões
```html
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-glow"
>
  Ação
</motion.button>
```

### Labels/Texto
```html
<label className="block text-sm font-semibold text-slate-200 mb-2">
  <Icon className="w-4 h-4 inline mr-2" />
  Label Text
</label>
```

## Animações Recomendadas

### Entrada
```javascript
initial={{ opacity: 0, y: 20 }}
animate={{ opacity: 1, y: 0 }}
transition={{ delay: 0.1 }}
```

### Hover
```javascript
whileHover={{ scale: 1.05 }}
whileTap={{ scale: 0.95 }}
```

### Loading
```javascript
animate={{ rotate: 360 }}
transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
```

## Tailwind Utilities Customizados

```css
@apply transition-all duration-300;  /* Global smooth transitions */

.glass-effect {
  @apply bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl;
}

.glass-effect-light {
  @apply bg-white/15 backdrop-blur-lg border border-white/30 rounded-xl;
}

.glass-effect-hover {
  @apply hover:bg-white/15 hover:border-white/30;
}
```

## Toast Styling

```javascript
toastOptions={{
  style: {
    background: 'rgba(15, 23, 42, 0.95)',
    color: '#e2e8f0',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 1px rgba(255, 255, 255, 0.1) inset',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
  },
  success: {
    background: 'rgba(5, 150, 105, 0.15)',
    border: '1px solid rgba(16, 185, 129, 0.3)',
  },
  error: {
    background: 'rgba(220, 38, 38, 0.15)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
  },
}}
```

## Combinações Recomendadas

### Form Field Completo
```html
<div>
  <label className="block text-sm font-semibold text-slate-200 mb-2">
    <Icon className="w-4 h-4 inline mr-2" />
    Campo
  </label>
  <input
    className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
  />
</div>
```

### Card Interativo
```html
<motion.div
  whileHover={{ scale: 1.02 }}
  className="glass-effect-light p-4 rounded-xl cursor-pointer group hover:bg-white/20"
>
  <h4 className="font-semibold text-white">Título</h4>
  <p className="text-sm text-slate-300">Descrição</p>
</motion.div>
```

### Stat Card
```html
<motion.div
  whileHover={{ scale: 1.05 }}
  className="glass-effect-light p-4 rounded-xl text-center border-l-4 border-blue-500"
>
  <p className="text-2xl font-bold text-blue-300">123</p>
  <p className="text-sm text-slate-300">Label</p>
</motion.div>
```

## Variáveis Disponíveis

### Spacing
- `p-3`, `p-4`, `p-6`, `p-8` - Padding
- `m-2`, `m-4`, `m-6` - Margin
- `gap-2`, `gap-3`, `gap-4` - Grid gap

### Tamanhos
- `w-full`, `max-w-2xl`, `max-w-7xl` - Widths
- `h-screen`, `h-full`, `h-64` - Heights
- `rounded-xl`, `rounded-2xl` - Borders

### Responsive
- `md:`, `lg:` - Breakpoints
- `grid-cols-1 md:grid-cols-2 lg:grid-cols-3` - Responsive grid

---

**Dica**: Use essas classes e padrões para manter consistência visual em todo o sistema PRAGMA!
