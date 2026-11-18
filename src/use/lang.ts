const LANG = import.meta.env.VITE_APP_LANG as string

console.log('LANG:', LANG)

export const useLang = () => {
  // 固定中文显示
  const lang = 'zh'
  const isZh = true
  const setLang = (lang) => {
    localStorage.setItem('lang', 'zh')
    window.location.reload()
  }
  return {
    lang,
    isZh,
    setLang
  }
}
