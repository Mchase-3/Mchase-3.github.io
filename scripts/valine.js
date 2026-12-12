/* global hexo */

'use strict';

// 把 Valine 评论接回 NexT 8（NexT 8 已移除内置 Valine 支持）
// 配置写在 _config.next.yml 的 valine: 下
hexo.extend.filter.register('theme_inject', injects => {
  const cfg = hexo.theme.config.valine || {};
  if (!cfg.enable) return;

  if (!cfg.appId || !cfg.appKey) {
    hexo.log.warn('valine.appId / valine.appKey 未配置，评论不会加载。');
    return;
  }

  // 评论容器：NexT 只在 page.comments 为真时渲染（文章页和留言板页都满足）
  injects.comment.raw('valine', '<div class="comments" id="vcomments"></div>', {}, { cache: true });

  const options = {
    el: '#vcomments',
    appId: cfg.appId,
    appKey: cfg.appKey,
    placeholder: cfg.placeholder || 'ヾ(≧▽≦*)o 说点什么吧~',
    avatar: cfg.avatar || 'mm',
    meta: cfg.meta || ['nick', 'mail', 'link'],
    pageSize: cfg.pageSize || 10,
    lang: cfg.lang || 'zh-CN',
    recordIP: cfg.recordIP === true,
    requiredFields: cfg.requiredFields || []
  };

  // 只在有评论容器的页面才去加载 Valine，首页/归档不会多加载一个脚本
  injects.bodyEnd.raw('valine', `<script>
(function () {
  if (!document.getElementById('vcomments')) return;
  var s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/valine@1.5.1/dist/Valine.min.js';
  s.onload = function () {
    new Valine(${JSON.stringify(options)});
  };
  s.onerror = function () {
    var el = document.getElementById('vcomments');
    if (el) el.innerHTML = '<p style="color:#999">评论组件加载失败，请检查网络或 CDN。</p>';
  };
  document.body.appendChild(s);
})();
</script>`, {}, { cache: true });
});
