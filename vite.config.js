import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { APP_DEVELOPER, CONTACT_EMAIL } from './src/utils/contact.js'

// /contact with its details already in the page, so it can be read without
// running JavaScript. React replaces this with ContactPage.jsx when it starts.
const staticContactPage = () => ({
  name: 'static-contact-page',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    const source = String(bundle['index.html'].source)
      .replace(/<title>.*?<\/title>/, '<title>Contact us - 10TV News</title>')
      .replace('<div id="root"></div>', `<div id="root"><main style="max-width:768px;margin:0 auto;padding:112px 16px 48px;line-height:1.8">
    <h1 style="font-size:36px;font-weight:700">Contact us</h1>
    <p>For news tips, questions, complaints, or help with the 10TV News website or app, write to us.</p>
    <p>Email: <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>
    <p>Published by: 10TV News</p>
    <p>Founder &amp; CEO: Siva Sankar Chalavadi</p>
    <p>Editor: Siva Subramanyam CH</p>
    <p>App developer: ${APP_DEVELOPER}</p>
  </main></div>`)
    if (!source.includes(CONTACT_EMAIL)) this.error('contact.html: the page has no contact details')
    this.emitFile({ type: 'asset', fileName: 'contact.html', source })
  }
})

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), staticContactPage()],
  server: {
    port: 3000,
    open: true
  },
  build: {
    outDir: 'dist',
    sourcemap: true
  }
})
