import { getArticles } from '../lib/feishu';
import Link from 'next/link';

export default function Home({ articles }) {
  return (
    <div className="min-h-screen">
      {/* 头部 */}
      <header className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold text-gray-900">我的博客</h1>
          <p className="text-gray-600 mt-1">基于飞书多维表格构建</p>
        </div>
      </header>

      {/* 文章列表 */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid gap-6">
          {articles.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              暂无文章，请在飞书多维表格中添加内容并将状态设为「已发布」
            </div>
          ) : (
            articles.map((article) => (
              <article
                key={article.id}
                className="bg-white rounded-lg shadow hover:shadow-md transition-shadow"
              >
                <Link href={`/article/${article.id}`}>
                  <div className="p-6 cursor-pointer">
                    {/* 分类和标签 */}
                    <div className="flex items-center gap-2 mb-2">
                      {article.category && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {article.category}
                        </span>
                      )}
                      {article.tags?.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* 标题 */}
                    <h2 className="text-xl font-bold mb-2 hover:text-blue-600">
                      {article.title || '无标题'}
                    </h2>

                    {/* 摘要 */}
                    {article.summary && (
                      <p className="text-gray-600 mb-3 line-clamp-2">
                        {article.summary}
                      </p>
                    )}

                    {/* 元信息 */}
                    <div className="flex items-center text-sm text-gray-500">
                      {article.author && (
                        <span className="mr-4">作者：{article.author}</span>
                      )}
                      {article.publishedAt && (
                        <span>
                          {new Date(article.publishedAt).toLocaleDateString('zh-CN')}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              </article>
            ))
          )}
        </div>
      </main>

      {/* 页脚 */}
      <footer className="border-t mt-12 py-6 text-center text-gray-500 text-sm">
        <p>Powered by Next.js + 飞书多维表格</p>
      </footer>
    </div>
  );
}

// 服务端获取数据
export async function getStaticProps() {
  try {
    const articles = await getArticles();
    return {
      props: { articles },
      // 每 5 分钟重新生成
      revalidate: 300,
    };
  } catch (error) {
    console.error('获取文章失败:', error);
    return {
      props: { articles: [] },
      revalidate: 60,
    };
  }
}