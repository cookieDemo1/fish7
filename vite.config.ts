import path from 'path'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import legacy from '@vitejs/plugin-legacy'
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { VantResolver } from '@vant/auto-import-resolver'

// import { getThemeVariables } from 'ant-design-vue/dist/theme'

const resolve = (dir: string) => path.join(__dirname, dir)

export default defineConfig(({ command, mode }) => {
  // 加载环境变量
  const env = loadEnv(mode, process.cwd(), '')

  // 根据 VITE_APP_MODE 确定打包目录
  const appMode = env.VITE_APP_MODE || ''
  // const basePath = appMode ? `/${appMode}/` : '/'
  const outDir = appMode ? `${appMode.replace('inch', 'dist')}` : 'dist7'

  return {
    base: '/', // 设置基础路径
    plugins: [
      vue(),
      vueJsx(),
      AutoImport({
        resolvers: [VantResolver()]
      }),
      Components({
        resolvers: [VantResolver()]
      }),
      createSvgIconsPlugin({
        // 指定要缓存的图标文件夹
        iconDirs: [resolve('src/assets/svg')],
        // 指定象征符号
        symbolId: 'icon-[name]'
      }),
      legacy({
        additionalLegacyPolyfills: ['regenerator-runtime/runtime']
      }),
      AutoImport({
        imports: [
          // 预先设置
          'vue',
          'vue-router',
          'vue-i18n',
          {
            '@/utils/PropTypes': [['default', 'PropTypes']],
            '@/utils/index': [['*', 'utils']],
            '@/utils/constant': [['*', 'constant']],
            '@/use/index': [['*', 'use']],
            '@/api/index': [['default', 'api']],
            '@/store/index': [['*', 'store']]
          }
        ],
        dts: './src/auto-imports.d.ts'
      })
    ],
    resolve: {
      // 设置别名
      alias: {
        '@': resolve('src')
      }
    },
    css: {
      // css预处理器
      preprocessorOptions: {
        less: {
          additionalData: `
            @import "./src/style/var.less";
            @import "./src/style/mixin.less";
            @import "./src/style/theme.less";
          `,
          modifyVars: {
            'primary-color': '#2e9bff', // 全局主色
            'success-color': '#2bf69d', // 成功色
            'warning-color': '#f59e0b', // 警告色
            'error-color': '#ff5e5e', // 错误色
            // 'border-radius-base': '32px',

            'body-background': '#212c3b',
            'component-background': '#1F2839',

            'text-color': '#e5eaf2', // 主文本色
            'text-color-secondary': '#c7cede', // 次文本色

            'border-color-base': '#313a4c', // 边框色

            'btn-default-color': '#e5eaf2',
            'btn-default-bg': 'rgba(255,255,255,.12)',
            'btn-default-border': '1px solid rgba(255,255,255,.2)',

            'btn-height-base': '40px',
            'border-radius-base': '2px', // 组件/浮层圆角
            'input-placeholder-color': '#9099ab',
            'input-icon-color': '#565761',
            'input-icon-hover-color': '#b4c1d4',

            'checkbox-check-color': '#414a58',
            'van-border-color': 'rgba(229, 234, 242, 0.25)',
            'primary-color-active': '#45b1ff',
            'primary-color-hover': '#45b1ff'
          },
          javascriptEnabled: true
        }
      }
    },
    server: {
      hmr: true,
      proxy: {
        // 视频接口调试：代理到摄像头服务
        // '/api/red/carme_play_list': {
        //   target: 'http://172.16.14.223',
        //   changeOrigin: true
        // }
        // // 云台控制
        // '/api/red/carme_control': {
        //   target: 'http://172.21.1.16:80',
        //   changeOrigin: true
        // },
        '/api': {
          target: 'http://127.0.0.1:3000/',
          // target: 'http://172.16.14.223',
          // target: 'http://172.16.14.77',
          changeOrigin: true
        }
        // '/uploads': {
        //   target: 'http://172.16.9.106:8001',
        //   changeOrigin: true,
        //   rewrite: (path) => path.replace(/^\/uploads/, '')
        // }
      }
    },
    build: {
      outDir: outDir, // 设置输出目录
      emptyOutDir: true // 构建前清空目录
    }
  }
})
