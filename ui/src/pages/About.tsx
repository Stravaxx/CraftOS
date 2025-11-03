import React from 'react'
import { Layout } from '../components/Layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { ExternalLink, Github, GitlabIcon as Gitlab, Book, MessageCircle } from 'lucide-react'
import { useI18n } from '../contexts/I18nContext'

export function About() {
  const { t } = useI18n()

  const appInfo = {
    name: 'CraftOS',
    version: '1.0.0',
    build: '20250101',
    description: t('app.description'),
    github: 'https://github.com/stravaxx/craftos',
    gitlab: 'https://gitlab.com/stravaxx/craftos',
    documentation: 'https://docs.craftos.io',
    support: 'https://support.craftos.io',
    license: 'Open Source'
  }

  const libraries = [
    { name: 'React', version: '18.3.1', license: 'MIT' },
    { name: 'TypeScript', version: '5.x', license: 'Apache-2.0' },
    { name: 'Tailwind CSS', version: '4.x', license: 'MIT' },
    { name: 'Radix UI', version: 'Latest', license: 'MIT' },
    { name: 'Lucide React', version: 'Latest', license: 'ISC' },
    { name: 'React Router', version: '6.x', license: 'MIT' },
    { name: 'Recharts', version: 'Latest', license: 'MIT' },
  ]

  const features = [
    'Multi-database support (PostgreSQL, MariaDB, SQLite)',
    'Node management with Master/Backup failover',
    'OAuth2 authentication (Google, GitHub, Microsoft)',
    'SMTP email notifications',
    'TOTP two-factor authentication',
    'Custom user groups and permissions',
    'Real-time server monitoring',
    'SSH terminal integration',
    'SFTP file management',
    'Modrinth & CurseForge integration',
    'Multi-language support (EN, FR, DE, ES, IT)',
    'Responsive mobile design',
    'Wake-on-LAN support',
    'Automated backups',
    'Docker & Physical server support'
  ]

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-white text-4xl">{appInfo.name}</h1>
          <p className="text-white/60">{appInfo.description}</p>
          <div className="flex justify-center gap-2">
            <Badge variant="outline" className="bg-[var(--theme-color)]/20 border-[var(--theme-color)]/40 text-white">
              {t('about.version')} {appInfo.version}
            </Badge>
            <Badge variant="outline" className="bg-white/10 border-white/20 text-white">
              {t('about.build')} {appInfo.build}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Info Card */}
          <Card className="bg-black/40 backdrop-blur-md border-white/10">
            <CardHeader>
              <CardTitle className="text-white">{t('common.info')}</CardTitle>
              <CardDescription className="text-white/60">
                Application information and links
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start bg-white/5 border-white/10 hover:bg-white/10 text-white"
                  onClick={() => window.open(appInfo.github, '_blank')}
                >
                  <Github className="w-4 h-4 mr-2" />
                  {t('about.github')}
                  <ExternalLink className="w-4 h-4 ml-auto" />
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start bg-white/5 border-white/10 hover:bg-white/10 text-white"
                  onClick={() => window.open(appInfo.gitlab, '_blank')}
                >
                  <Gitlab className="w-4 h-4 mr-2" />
                  {t('about.gitlab')}
                  <ExternalLink className="w-4 h-4 ml-auto" />
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start bg-white/5 border-white/10 hover:bg-white/10 text-white"
                  onClick={() => window.open(appInfo.documentation, '_blank')}
                >
                  <Book className="w-4 h-4 mr-2" />
                  {t('about.documentation')}
                  <ExternalLink className="w-4 h-4 ml-auto" />
                </Button>

                <Button
                  variant="outline"
                  className="w-full justify-start bg-white/5 border-white/10 hover:bg-white/10 text-white"
                  onClick={() => window.open(appInfo.support, '_blank')}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  {t('about.support')}
                  <ExternalLink className="w-4 h-4 ml-auto" />
                </Button>
              </div>

              <div className="pt-4 border-t border-white/10">
                <p className="text-white/60 text-sm">{t('about.license')}</p>
                <p className="text-white">{appInfo.license}</p>
              </div>
            </CardContent>
          </Card>

          {/* Features Card */}
          <Card className="bg-black/40 backdrop-blur-md border-white/10">
            <CardHeader>
              <CardTitle className="text-white">Features</CardTitle>
              <CardDescription className="text-white/60">
                Main features and capabilities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-white/80 text-sm">
                {features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-[var(--theme-color)] mr-2">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Libraries Card */}
          <Card className="bg-black/40 backdrop-blur-md border-white/10 lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-white">{t('about.libraries')}</CardTitle>
              <CardDescription className="text-white/60">
                Third-party libraries and dependencies
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {libraries.map((lib) => (
                  <div
                    key={lib.name}
                    className="p-4 bg-white/5 border border-white/10 rounded-lg"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-white font-medium">{lib.name}</p>
                        <p className="text-white/60 text-sm">{lib.version}</p>
                      </div>
                      <Badge variant="outline" className="bg-white/5 border-white/10 text-white text-xs">
                        {lib.license}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center text-white/40 text-sm">
          <p>Made with ❤️ by the CraftOS Team</p>
          <p className="mt-1">© 2025 CraftOS. All rights reserved.</p>
        </div>
      </div>
    </Layout>
  )
}
