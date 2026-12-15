import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Política de Privacidade',
  description:
    'Saiba como o portal SFC — A Joia do Recôncavo utiliza cookies e tecnologias de análise e publicidade.',
  robots: {
    index: true,
    follow: true
  }
}

export default function PrivacyPage() {
  return (
    <main className='mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:py-16'>
      <header className='mb-10'>
        <p className='text-sm font-medium uppercase tracking-wider text-base-content/60'>
          SFC — A Joia do Recôncavo
        </p>

        <h1 className='mt-2 text-3xl font-bold sm:text-4xl'>
          Política de Privacidade
        </h1>

        <p className='mt-4 text-sm text-base-content/60'>
          Última atualização: dezembro de 2026
        </p>
      </header>

      <div className='space-y-8 leading-relaxed text-base-content/80'>
        <section>
          <h2 className='mb-3 text-xl font-semibold text-base-content'>
            1. Sobre o portal
          </h2>

          <p>
            O SFC — A Joia do Recôncavo é um portal independente dedicado à
            divulgação de informações sobre história, cultura, turismo,
            patrimônio, eventos e iniciativas de São Francisco do Conde, na
            Bahia.
          </p>

          <p className='mt-3'>
            Esta política explica como informações podem ser coletadas e
            utilizadas durante a navegação no portal.
          </p>
        </section>

        <section>
          <h2 className='mb-3 text-xl font-semibold text-base-content'>
            2. Informações coletadas
          </h2>

          <p>
            Podemos utilizar informações técnicas relacionadas à navegação, como
            endereço IP, tipo de navegador, dispositivo, páginas acessadas,
            duração da visita e interações realizadas no portal.
          </p>

          <p className='mt-3'>
            Caso sejam disponibilizados formulários ou outros recursos de
            interação, as informações fornecidas voluntariamente serão
            utilizadas para a finalidade informada no momento da coleta.
          </p>
        </section>

        <section>
          <h2 className='mb-3 text-xl font-semibold text-base-content'>
            3. Cookies e tecnologias semelhantes
          </h2>

          <p>
            Cookies são pequenos arquivos ou identificadores armazenados no
            navegador que podem ajudar a manter funcionalidades, compreender a
            utilização do portal e oferecer conteúdos publicitários.
          </p>

          <p className='mt-3'>
            O visitante pode aceitar ou rejeitar tecnologias opcionais por meio
            do aviso de preferências exibido no portal. A escolha pode ser
            alterada posteriormente pelo controle de preferências de cookies.
          </p>
        </section>

        <section>
          <h2 className='mb-3 text-xl font-semibold text-base-content'>
            4. Serviços de terceiros
          </h2>

          <div className='space-y-4'>
            <div>
              <h3 className='font-semibold text-base-content'>
                Google Analytics e Google Tag Manager
              </h3>
              <p>
                Poderão ser utilizados para compreender o tráfego, as páginas
                visitadas e a utilização do portal. O Google Tag Manager
                gerencia as tags de medição configuradas para o site.
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base-content'>
                Microsoft Clarity
              </h3>
              <p>
                Poderá ser utilizado para analisar interações e padrões de
                navegação, incluindo mapas de calor e gravações de sessões,
                conforme as configurações de privacidade do serviço.
              </p>
            </div>

            <div>
              <h3 className='font-semibold text-base-content'>
                Google AdSense
              </h3>
              <p>
                Poderá ser utilizado para exibir anúncios no portal. O serviço
                pode utilizar cookies e tecnologias semelhantes para selecionar
                e medir anúncios, de acordo com as configurações de
                consentimento e publicidade aplicáveis.
              </p>
            </div>
          </div>

          <p className='mt-3'>
            Esses serviços são fornecidos por terceiros e podem tratar
            informações de acordo com suas próprias políticas de privacidade.
          </p>
        </section>

        <section>
          <h2 className='mb-3 text-xl font-semibold text-base-content'>
            5. Finalidades do tratamento
          </h2>

          <p>As informações poderão ser utilizadas para:</p>

          <ul className='mt-3 list-disc space-y-2 pl-6'>
            <li>Manter e melhorar o funcionamento do portal.</li>
            <li>Compreender o interesse dos visitantes pelos conteúdos.</li>
            <li>Identificar problemas de navegação e desempenho.</li>
            <li>Medir resultados de conteúdo e divulgação.</li>
            <li>Exibir e mensurar publicidade, quando aplicável.</li>
            <li>Atender solicitações enviadas pelos visitantes.</li>
          </ul>
        </section>

        <section>
          <h2 className='mb-3 text-xl font-semibold text-base-content'>
            6. Compartilhamento e armazenamento
          </h2>

          <p>
            Informações poderão ser processadas por fornecedores de tecnologia
            necessários à operação do portal, observadas as finalidades
            informadas e as medidas de segurança aplicáveis.
          </p>

          <p className='mt-3'>
            Os prazos de armazenamento podem variar conforme a finalidade, as
            configurações dos serviços utilizados e as obrigações legais
            aplicáveis.
          </p>
        </section>

        <section>
          <h2 className='mb-3 text-xl font-semibold text-base-content'>
            7. Direitos dos titulares
          </h2>

          <p>
            Nos termos da legislação aplicável, especialmente da Lei Geral de
            Proteção de Dados Pessoais (LGPD), o titular poderá solicitar
            informações sobre o tratamento de seus dados e exercer os direitos
            previstos na legislação.
          </p>
        </section>

        <section>
          <h2 className='mb-3 text-xl font-semibold text-base-content'>
            8. Contato
          </h2>

          <p>
            Para dúvidas, solicitações ou assuntos relacionados à privacidade e
            ao tratamento de dados pessoais, entre em contato pelo seguinte
            canal:
          </p>

          <p className='mt-3 font-semibold text-base-content'>
            sfcminhajoia@gmail.com
          </p>
        </section>

        <section>
          <h2 className='mb-3 text-xl font-semibold text-base-content'>
            9. Atualizações desta política
          </h2>

          <p>
            Esta política poderá ser atualizada para refletir mudanças nas
            funcionalidades do portal, nos serviços utilizados ou nas exigências
            legais aplicáveis. A versão vigente estará disponível nesta página.
          </p>
        </section>
      </div>
    </main>
  )
}
