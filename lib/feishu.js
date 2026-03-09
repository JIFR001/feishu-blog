// 飞书 API 封装

const FEISHU_API_BASE = 'https://open.feishu.cn/open-apis';

// 获取 tenant_access_token
async function getAccessToken() {
  const res = await fetch(`${FEISHU_API_BASE}/auth/v3/tenant_access_token/internal`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      app_id: process.env.FEISHU_APP_ID,
      app_secret: process.env.FEISHU_APP_SECRET,
    }),
  });
  
  const data = await res.json();
  if (data.code !== 0) {
    throw new Error(`获取 token 失败: ${data.msg}`);
  }
  
  return data.tenant_access_token;
}

// 获取文章列表
export async function getArticles(options = {}) {
  const token = await getAccessToken();
  const { pageSize = 50, filter } = options;
  
  // 默认只获取已发布的文章
  const defaultFilter = {
    conjunction: 'and',
    conditions: [
      {
        field_name: '状态',
        operator: 'is',
        value: ['已发布'],
      },
    ],
  };
  
  const res = await fetch(
    `${FEISHU_API_BASE}/bitable/v1/apps/${process.env.FEISHU_BITABLE_APP_TOKEN}/tables/${process.env.FEISHU_BITABLE_TABLE_ID}/records/search`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        filter: filter || defaultFilter,
        page_size: pageSize,
        sort: [
          {
            field_name: '发布时间',
            desc: true,
          },
        ],
      }),
    }
  );
  
  const data = await res.json();
  if (data.code !== 0) {
    throw new Error(`获取文章失败: ${data.msg}`);
  }
  
  return data.data.items.map(formatRecord);
}

// 获取单篇文章
export async function getArticle(recordId) {
  const token = await getAccessToken();
  
  const res = await fetch(
    `${FEISHU_API_BASE}/bitable/v1/apps/${process.env.FEISHU_BITABLE_APP_TOKEN}/tables/${process.env.FEISHU_BITABLE_TABLE_ID}/records/${recordId}`,
    {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    }
  );
  
  const data = await res.json();
  if (data.code !== 0) {
    throw new Error(`获取文章失败: ${data.msg}`);
  }
  
  return formatRecord(data.data.record);
}

// 获取所有分类
export async function getCategories() {
  const articles = await getArticles();
  const categories = [...new Set(articles.map(a => a.category).filter(Boolean))];
  return categories;
}

// 获取所有标签
export async function getTags() {
  const articles = await getArticles();
  const tags = [...new Set(articles.flatMap(a => a.tags || []).filter(Boolean))];
  return tags;
}

// 格式化记录
function formatRecord(item) {
  const fields = item.fields || {};
  return {
    id: item.record_id,
    title: fields['标题'] || '',
    summary: fields['摘要'] || '',
    content: fields['内容'] || '',
    cover: fields['封面']?.[0]?.file_token || null,
    category: fields['分类'] || '',
    tags: fields['标签'] || [],
    author: fields['作者']?.[0]?.name || '匿名',
    publishedAt: fields['发布时间'] ? new Date(fields['发布时间']).toISOString() : null,
    status: fields['状态'] || '草稿',
  };
}