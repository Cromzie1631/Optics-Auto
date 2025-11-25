export const metadata = {
  title: 'Optics Auto — автосвет и детейлинг',
  description: 'Премиальный салон автосвета и детейлинга Optics Auto. Ретрофит фар, Bi-LED линзы, полировка, химчистка, подсветка интерьера.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  )
}

