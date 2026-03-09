import { getArticle, getArticles } from '../../lib/feishu';
import Link from 'next/link';

export default function Article({ article }) {
  if (!article) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">文章不存在</h1>
          <Link href="/" className="text-blue-600 hover:underline">
            返回首页
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* 头部导航 */}
      <header className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Link href="/" className="text-blue-600 hover:underline">
            ← 返回首页
          </Link>
        </div>
      </header>

      {/* 文章内容 */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <article className="bg-white rounded-lg shadow p-8">
          {/* 分类和标签 */}
          <div className="flex items-center gap-2 mb-4">
            {article.category && (
              <span className="text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded">
                {article.category}
              </span>
            )}
            {article.tags?.map((tag) => (
              <span
                key={tag}
                className="text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* 标题 */}
          <h1 className="text-3xl font-bold mb-4">{article.title || '无标题'}</h1>

          {/* 元信息 */}
          <div className="flex items-center text-gray-500 mb-8 pb-4 border-b">
            {article.author && (
              <span className="mr-6">作者：{article.author}</span>
            )}
            {article.publishedAt && (
              <span>
                发布于：{new Date(article.publishedAt).toLocaleDateString('zh-CN')}
              </span>
            )}
          </div>

          {/* 摘要 */}
          {article.summary && (
            <div className="bg-gray-50 p-4 rounded-lg mb-6 text-gray-600 italic">
              {article.summary}
            </div>
          )}

          {/* 正文内容 */}
          <div className="prose">
            {article.content ? (
              <div className="whitespace-pre-wrap">{article.content}</div>
            ) : (
              <p className="text-gray-400">暂无内容</p>
            )}
          </div>
        </article>
      </main>

      {/* 页脚 */}
      <footer className="border-t mt-12 py-6 text-center text-gray-500 text-sm">
        <p>Powered by Next.js + 飞书多维表格</p>
      </footer>
    </div>
  );
}

// 生成静态路径
export async function getStaticPaths() {
  try {
    const articles = await getArticles();
    const paths = articles.map((article) => ({
      params: { id: article.id },
    }));
    
    return {
      paths,
      fallback: true, // 新文章会自动生成
    };
  } catch (error) {
    console.error('生成路径失败:', error);
    return {
      paths: [],
      fallback: true,
    };
  }
}

// 获取文章内容
export async function getStaticProps({ params }) {
  try {
    const article = await getArticle(params.id);
    return {
      props: { article },
      revalidate: 300, // 每 5 分钟重新生成
    };
  } catch (error) {
    console.error('获取文章失败:', error);
    return {
      props: { article: null },
      revalidate: 60,
    };
  }
}