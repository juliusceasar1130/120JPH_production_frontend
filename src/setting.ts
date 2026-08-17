/**
 * 最后修改时间->2025-08-11 16:40
 * 作者：chenliang
 */
//用于项目的logo和标题配置

// 获取环境变量中的API基础地址
const API_BASE = import.meta.env.VITE_SERVE || 'http://localhost:8080'

export default {
  title: import.meta.env.VITE_APP_TITLE || '120JPH数字化平台',
  // 说明：logo路径应为相对根目录的路径（即 /logo.png），
  // 因为Vite构建时会将 public 目录下的文件直接拷贝到根目录，Docker部署后Nginx也会以根目录提供静态资源。
  // 错误写法 '/public/logo.png' 实际会请求 http://xxx/public/logo.png，导致找不到图片。
  // 正确写法如下：
  logo: '/logo.png',
  logoHidden: true, //Logo组件是否隐藏

  // 统一API配置 - 使用环境变量
  avatar_upload_path: `${API_BASE}/file/avatarupload`,
  RP2_importData_path: `${API_BASE}/rp2/importData`,
  RP3_importData_path: `${API_BASE}/rp3/importData`,
  ai_agent_url:
    import.meta.env.VITE_AI_AGENT_URL || 'http://172.22.44.99/rearch/',
}
