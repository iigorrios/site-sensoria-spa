import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Aplica a todas as rotas, exceto API, /bio (árvore de links standalone; /links redireciona para ela),
  // /admin (painel interno standalone, fora da i18n), estáticos e arquivos com extensão.
  matcher: ['/((?!api|bio|links|admin|_next|_vercel|.*\\..*).*)'],
};
