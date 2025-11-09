import { useTranslation } from 'react-i18next';
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import SquaresBackground from "@/components/SquaresBackground";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { TiltCard } from "@/components/TiltCard";
import { 
  ArrowRight, 
  Sparkles,
  Zap,
  Brain,
  Eye,
  TrendingUp,
  Shield,
  Users,
  ShoppingCart,
  Activity,
  Play,
} from "lucide-react";
import { Link } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useRef, useState, useEffect } from "react";
import OrbNavigationMenu from "@/components/OrbNavigationMenu";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const { t, i18n } = useTranslation();
  const [, setLanguage] = useState(i18n.language);
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);

  const [heroRef, heroInView] = useInView({ triggerOnce: true, threshold: 0.1 });
  const [statsRef, statsInView] = useInView({ triggerOnce: true, threshold: 0.3 });
  const [isNavMenuOpen, setIsNavMenuOpen] = useState(false);

  // Listen for language changes and trigger re-render
  useEffect(() => {
    const handleLanguageChanged = (lng: string) => {
      setLanguage(lng);
    };
    i18n.on('languageChanged', handleLanguageChanged);
    return () => i18n.off('languageChanged', handleLanguageChanged);
  }, [i18n]);

  // AI Modules with translation keys
  const aiModules = [
    {
      id: "workplace",
      titleKey: "home.workplaceTitle",
      taglineKey: "home.workplaceTagline",
      icon: Users,
      gradient: "from-purple-500 via-pink-500 to-rose-500",
      videoUrl: "https://video.wixstatic.com/video/55cfc3_50d09c89d5894dc1bece1e46c4211f4a/360p/mp4/file.mp4",
      statsKey: "home.workplaceStats",
    },
    {
      id: "clinic",
      titleKey: "home.clinicTitle",
      taglineKey: "home.clinicTagline",
      icon: Activity,
      gradient: "from-cyan-500 via-blue-500 to-indigo-500",
      videoUrl: "https://video.wixstatic.com/video/55cfc3_9867aad8b36b4049a3f29c43de9ac9d7/720p/mp4/file.mp4",
      statsKey: "home.clinicStats",
    },
    {
      id: "access",
      titleKey: "home.accessTitle",
      taglineKey: "home.accessTagline",
      icon: Shield,
      gradient: "from-green-500 via-emerald-500 to-teal-500",
      videoUrl: "https://video.wixstatic.com/video/11062b_4275536deb4746ff8061950373e53ab0/720p/mp4/file.mp4",
      statsKey: "home.accessStats",
    },
    {
      id: "retail",
      titleKey: "home.retailTitle",
      taglineKey: "home.retailTagline",
      icon: ShoppingCart,
      gradient: "from-orange-500 via-red-500 to-pink-500",
      videoUrl: "https://video.wixstatic.com/video/11062b_407e13c69b8041af88725714590d991a/720p/mp4/file.mp4",
      statsKey: "home.retailStats",
    },
  ];

  return (
    <div ref={containerRef} className="min-h-screen bg-background overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center">
        {/* Squares Background */}
        <SquaresBackground onClick={() => setIsNavMenuOpen(true)} />

        {/* Navigation Menu */}
        <OrbNavigationMenu isOpen={isNavMenuOpen} onClose={() => setIsNavMenuOpen(false)} />

        <motion.div
          ref={heroRef}
          style={{ opacity, scale }}
          className="relative z-10 container mx-auto px-4 text-center pointer-events-none"
        >
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.5 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ 
              duration: 0.8, 
              type: "spring",
              bounce: 0.5
            }}
            className="inline-block mb-8"
          >
            <Badge className="px-6 py-2 text-sm bg-gradient-to-r from-primary/20 to-secondary/20 border-primary/30 backdrop-blur-sm relative overflow-hidden group">
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                animate={{
                  x: ["-100%", "200%"],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />
              <motion.div
                animate={{
                  rotate: [0, 360],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="inline-block"
              >
                <Sparkles className="w-4 h-4 mr-2 inline" />
              </motion.div>
              <span className="relative z-10">{t('home.nextGenVision')}</span>
            </Badge>
          </motion.div>

          <motion.h1
            className="text-4xl md:text-6xl lg:text-7xl font-bold mb-8 leading-none"
          >
            <motion.span 
              className="block relative"
              initial={{ opacity: 0, x: -50, rotateX: 90 }}
              animate={{ opacity: 1, x: 0, rotateX: 0 }}
              transition={{ duration: 0.8, delay: 0.2, type: "spring" }}
            >
              {t('home.title').split(' ')[0]}
            </motion.span>
            <div className="block relative overflow-hidden">
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                animate={{
                  x: ["-100%", "200%"],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />
              <motion.span
                className="block relative bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent"
                initial={{ opacity: 0, x: 50, rotateX: -90 }}
                animate={{ opacity: 1, x: 0, rotateX: 0 }}
                transition={{ duration: 0.8, delay: 0.4, type: "spring" }}
              >
                {t('home.title').split(' ').slice(1).join(' ')}
              </motion.span>
            </div>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-12"
          >
            {t('home.subtitle')}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="text-lg md:text-xl font-semibold mb-12"
          >
            {t('home.description')}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="flex flex-col sm:flex-row gap-6 justify-center mb-16 pointer-events-auto"
          >
            <Link href="/products">
              <Button 
                size="lg" 
                className="group relative overflow-hidden bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-lg px-10 py-7 rounded-full"
              >
                <span className="relative z-10 flex items-center">
                  <Play className="w-5 h-5 mr-2" />
                  {t('home.watchLiveDemo')}
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-secondary to-accent opacity-0 group-hover:opacity-100 transition-opacity" />
              </Button>
            </Link>
            <Link href="/use-cases">
              <Button 
                size="lg" 
                variant="outline" 
                className="glass border-2 border-primary/30 hover:border-primary/60 text-lg px-10 py-7 rounded-full backdrop-blur-md"
              >
                {t('home.exploreSolutions')}
                <Brain className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="flex flex-wrap justify-center gap-8 text-sm text-muted-foreground"
          >
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              <span>{t('home.deployInHours')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-secondary" />
              <span>{t('home.enterpriseSecurity')}</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-accent" />
              <span>{t('home.roiMonths')}</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.2 }}
            className="absolute bottom-12 left-1/2 -translate-x-1/2"
          >
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-6 h-10 border-2 border-primary/50 rounded-full flex items-start justify-center p-2"
            >
              <motion.div
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-1.5 h-1.5 bg-primary rounded-full"
              />
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section ref={statsRef} className="relative py-32 bg-gradient-to-b from-background to-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={statsInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <Badge variant="outline" className="mb-4 border-primary/30">
              <Eye className="w-4 h-4 mr-2" />
              {t('home.provenPerformance')}
            </Badge>
            <h2 className="text-5xl md:text-7xl font-bold mb-6">
              {t('home.provenPerformance')}{" "}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                {t('home.provenPerformance')}
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              {t('home.joinHundreds')}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              { value: 40, suffix: "%", labelKey: "home.reducedOvertime", sublabelKey: "home.workplaceAnalytics", color: "from-purple-500 to-pink-500" },
              { value: 25, suffix: "%", labelKey: "home.increasedSales", sublabelKey: "home.retailAnalytics", color: "from-cyan-500 to-blue-500" },
              { value: 4, suffix: " Mo", labelKey: "home.averageRoi", sublabelKey: "home.acrossAllModules", color: "from-green-500 to-emerald-500" },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={statsInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.6, delay: idx * 0.2 }}
              >
                <TiltCard>
                  <Card className="glass-card p-8 text-center border-2 border-primary/10 hover:border-primary/30 transition-all">
                    <div className={`text-6xl md:text-7xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent mb-4`}>
                      <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                    </div>
                    <div className="text-lg font-semibold mb-2">{t(stat.labelKey)}</div>
                    <div className="text-sm text-muted-foreground">{t(stat.sublabelKey)}</div>
                    
                    <div className="mt-6 h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={statsInView ? { width: `${(stat.value / (stat.suffix === '%' ? 100 : 12)) * 100}%` } : {}}
                        transition={{ duration: 1.5, delay: idx * 0.2 + 0.5 }}
                        className={`h-full bg-gradient-to-r ${stat.color}`}
                      />
                    </div>
                  </Card>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Modules */}
      <section className="relative py-32">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <Badge variant="outline" className="mb-4 border-secondary/30">
              <Brain className="w-4 h-4 mr-2" />
              {t('home.aiPoweredSolutions')}
            </Badge>
            <h2 className="text-5xl md:text-7xl font-bold mb-6">
              {t('home.chooseIntelligence')}{" "}
              <span className="bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent">
                {t('home.chooseIntelligence')}
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              {t('home.purposeBuilt')}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {aiModules.map((module, idx) => {
              const Icon = module.icon;
              return (
                <motion.div
                  key={module.id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: idx * 0.1 }}
                >
                  <TiltCard>
                    <Card className="glass-card p-6 border-2 border-primary/10 hover:border-primary/30 transition-all h-full flex flex-col">
                      <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${module.gradient} flex items-center justify-center mb-4`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-xl font-bold mb-2">{t(module.titleKey)}</h3>
                      <p className="text-sm text-muted-foreground mb-4 flex-1">{t(module.taglineKey)}</p>
                      <div className={`p-4 rounded-lg bg-gradient-to-br ${module.gradient} bg-opacity-10 border border-primary/20`}>
                        <p className="text-sm font-semibold">{t(module.statsKey)}</p>
                      </div>
                    </Card>
                  </TiltCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 bg-gradient-to-b from-background to-muted/30">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-5xl md:text-7xl font-bold mb-6">
              {t('home.readyToDeploy')}
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-12">
              {t('home.bookDemo30')}
            </p>
            <Link href="/contact">
              <Button size="lg" className="px-10 py-7 rounded-full text-lg">
                {t('common.bookDemo')}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

