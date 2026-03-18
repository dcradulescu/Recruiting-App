import React, { useState } from 'react';
import { Heart, Shield, Users, Clock, ArrowRight, Sparkles, CheckCircle, LogIn } from 'lucide-react';
import { useAuth } from '@getmocha/users-service/react';

interface LandingPageProps {
  onGetStarted: () => void;
}

/**
 * Modern landing page with video and compelling CTAs
 */
export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  const [videoLoaded] = useState(false);
  const { redirectToLogin } = useAuth();

  return (
    <div className="min-h-screen bg-background-primary">
      
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-pastel-blue via-background-primary to-pastel-teal">
        {/* Animated background elements with pastel colors */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 -left-4 w-96 h-96 bg-pastel-blue rounded-full mix-blend-multiply filter blur-3xl animate-blob opacity-70" />
          <div className="absolute top-0 -right-4 w-96 h-96 bg-pastel-teal rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000 opacity-70" />
          <div className="absolute -bottom-8 left-20 w-96 h-96 bg-pastel-mint rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-4000 opacity-70" />
          
          {/* Decorative floating hearts */}
          <div className="absolute top-20 left-[10%] animate-float">
            <Heart className="w-8 h-8 text-pastel-teal opacity-40" fill="currentColor" />
          </div>
          <div className="absolute top-40 right-[15%] animate-float animation-delay-1000">
            <Heart className="w-6 h-6 text-pastel-mint opacity-40" fill="currentColor" />
          </div>
          <div className="absolute bottom-32 right-[25%] animate-float animation-delay-2000">
            <Heart className="w-10 h-10 text-pastel-blue opacity-40" fill="currentColor" />
          </div>
          <div className="absolute top-60 left-[20%] animate-float animation-delay-3000">
            <Sparkles className="w-7 h-7 text-pastel-teal opacity-40" />
          </div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="text-center mb-12">
            {/* Logo/Brand with enhanced styling */}
            <div className="inline-flex items-center gap-3 mb-8 px-8 py-4 bg-background-card rounded-icon border-2 border-pastel-teal shadow-hover animate-in fade-in zoom-in duration-700">
              <div className="relative">
                <Heart className="w-8 h-8 text-text-primary animate-pulse" fill="currentColor" />
                <div className="absolute inset-0 bg-pastel-teal rounded-full blur-xl opacity-50 animate-ping" />
              </div>
              <span className="text-3xl font-semibold bg-gradient-to-r from-text-primary via-text-primary to-text-primary bg-clip-text">
                Visiting Angels
              </span>
            </div>

            <h1 className="text-5xl md:text-7xl lg:text-8xl font-semibold text-text-primary mb-6 leading-tight animate-in slide-in-from-bottom-4 fade-in duration-1000">
              Make a Difference
              <br />
              <span className="bg-gradient-to-r from-pastel-blue via-pastel-teal to-pastel-mint bg-clip-text text-transparent animate-gradient bg-[length:200%_auto]">
                Every Single Day
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-text-secondary font-normal max-w-3xl mx-auto mb-10 leading-relaxed animate-in slide-in-from-bottom-6 fade-in duration-1000 animation-delay-200">
              Join America's choice in senior care. Transform lives as a professional caregiver in Greenville & Anderson, SC.
            </p>

            {/* CTA Buttons with enhanced styling */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-4 animate-in slide-in-from-bottom-8 fade-in duration-1000 animation-delay-400">
              <button
                onClick={onGetStarted}
                className="
                  group inline-flex items-center gap-3 px-12 py-6
                  bg-gradient-to-r from-pastel-blue to-pastel-teal
                  text-text-primary text-xl font-semibold
                  rounded-button shadow-hover
                  hover:shadow-2xl hover:scale-105
                  transition-all duration-300
                  border-2 border-pastel-teal
                  relative overflow-hidden
                "
              >
                <span className="relative z-10">Start Application</span>
                <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform relative z-10" />
                <div className="absolute inset-0 bg-gradient-to-r from-pastel-teal to-pastel-mint opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>

              <button
                onClick={redirectToLogin}
                className="
                  group inline-flex items-center gap-3 px-12 py-6
                  bg-background-card border-2 border-pastel-blue
                  text-text-primary text-xl font-semibold
                  rounded-button shadow-soft hover:shadow-hover
                  hover:bg-pastel-blue hover:scale-105
                  transition-all duration-300
                "
              >
                <LogIn className="w-6 h-6" />
                <span>Check Status</span>
              </button>
            </div>

            <div className="mt-6 inline-flex items-center gap-6 px-8 py-4 bg-background-card/80 backdrop-blur-sm rounded-button border border-pastel-mint shadow-soft">
              <div className="flex items-center gap-2 text-text-primary">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="font-semibold">Live Hiring</span>
              </div>
              <div className="w-px h-6 bg-border" />
              <span className="text-text-secondary font-medium">⚡ 15 minutes</span>
              <div className="w-px h-6 bg-border" />
              <span className="text-text-secondary font-medium">✨ No commitment</span>
            </div>
          </div>

          {/* Video Section with enhanced frame */}
          <div className="max-w-5xl mx-auto animate-in slide-in-from-bottom-10 fade-in duration-1000 animation-delay-600">
            <div className="relative rounded-card overflow-hidden shadow-2xl bg-gradient-to-br from-pastel-blue to-pastel-teal p-1">
              <div className="bg-background-card rounded-card overflow-hidden">
                <div className="aspect-video bg-gradient-to-br from-pastel-mint/20 to-pastel-blue/20 flex items-center justify-center">
                  {!videoLoaded ? (
                    <div className="text-center">
                      <div className="inline-flex items-center gap-4 px-10 py-6 bg-gradient-to-r from-pastel-blue to-pastel-teal rounded-button border-2 border-background-card cursor-pointer hover:shadow-2xl hover:scale-105 transition-all">
                        <div className="w-16 h-16 bg-background-card rounded-full flex items-center justify-center shadow-soft">
                          <div className="w-0 h-0 border-t-10 border-t-transparent border-l-16 border-l-text-primary border-b-10 border-b-transparent ml-1" />
                        </div>
                        <span className="text-text-primary font-semibold text-2xl">Watch Our Story</span>
                      </div>
                      <p className="mt-6 text-text-secondary text-lg font-medium">Learn what makes Visiting Angels special</p>
                    </div>
                  ) : (
                    <iframe
                      className="w-full h-full"
                      src="https://www.youtube.com/embed/dQw4w9WgXcQ"
                      title="Visiting Angels Introduction"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  )}
                </div>
              </div>

              {/* Animated badges */}
              <div className="absolute top-6 right-6 flex gap-2">
                <div className="px-4 py-2 bg-gradient-to-r from-green-400 to-emerald-400 text-white text-sm font-semibold uppercase rounded-button shadow-soft animate-pulse">
                  🔥 Hiring Now
                </div>
              </div>
              
              <div className="absolute bottom-6 left-6 px-4 py-2 bg-background-card/90 backdrop-blur-sm text-text-primary text-sm font-semibold rounded-button border border-pastel-blue shadow-soft">
                ⭐ Rated 4.9/5 by Caregivers
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="py-20 bg-background-card relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-pastel-mint/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-pastel-blue/30 rounded-full blur-3xl" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-pastel-mint to-pastel-teal text-text-primary rounded-button font-semibold text-sm uppercase tracking-wider mb-6 shadow-soft">
              <Sparkles className="w-4 h-4" />
              Benefits & Perks
            </div>
            <h2 className="text-4xl md:text-5xl font-semibold text-text-primary mb-4">
              Why Caregivers Love Working With Us
            </h2>
            <p className="text-xl text-text-secondary font-normal">
              More than a job—it's a calling
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <Heart className="w-10 h-10" />,
                title: 'Meaningful Work',
                description: 'Make a real difference in seniors\' lives every day',
                color: 'from-pastel-blue to-pastel-teal',
                iconBg: 'bg-pastel-blue'
              },
              {
                icon: <Clock className="w-10 h-10" />,
                title: 'Flexible Schedule',
                description: 'Choose shifts that fit your life—days, nights, weekends',
                color: 'from-pastel-teal to-pastel-mint',
                iconBg: 'bg-pastel-teal'
              },
              {
                icon: <Users className="w-10 h-10" />,
                title: 'Supportive Team',
                description: 'Join a family of caregivers who have your back',
                color: 'from-pastel-mint to-pastel-blue',
                iconBg: 'bg-pastel-mint'
              },
              {
                icon: <Shield className="w-10 h-10" />,
                title: 'Competitive Pay',
                description: 'Earn $12-25/hr with opportunities for advancement',
                color: 'from-pastel-blue to-pastel-teal',
                iconBg: 'bg-pastel-blue'
              }
            ].map((benefit, i) => (
              <div
                key={i}
                className="group relative p-8 rounded-card border-2 border-border transition-all duration-300 hover:shadow-hover hover:scale-105 bg-background-card overflow-hidden"
              >
                {/* Gradient overlay on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${benefit.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
                
                <div className={`inline-flex p-5 rounded-icon ${benefit.iconBg} mb-6 group-hover:scale-110 transition-transform shadow-soft relative z-10`}>
                  <div className="text-text-primary">
                    {benefit.icon}
                  </div>
                </div>
                <h3 className="text-2xl font-semibold text-text-primary mb-4 relative z-10">
                  {benefit.title}
                </h3>
                <p className="text-text-secondary font-normal leading-relaxed relative z-10">
                  {benefit.description}
                </p>
                
                {/* Decorative corner element */}
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-transparent via-transparent to-pastel-blue/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Process Section */}
      <div className="py-20 bg-gradient-to-br from-pastel-blue/20 via-background-secondary to-pastel-mint/20 relative overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-10 left-10 w-40 h-40 bg-pastel-teal rounded-full blur-2xl animate-pulse" />
          <div className="absolute bottom-10 right-10 w-40 h-40 bg-pastel-blue rounded-full blur-2xl animate-pulse animation-delay-1000" />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-pastel-blue to-pastel-mint text-text-primary rounded-button font-semibold text-sm uppercase tracking-wider mb-6 shadow-soft">
              <Sparkles className="w-5 h-5" />
              Simple 4-Step Process
            </div>
            <h2 className="text-4xl md:text-5xl font-semibold text-text-primary mb-4">
              Your Journey to Caregiving
            </h2>
            <p className="text-xl text-text-secondary font-normal">
              From application to your first day—we make it easy
            </p>
          </div>

          <div className="relative">
            {/* Enhanced connection line with gradient */}
            <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-2 bg-gradient-to-r from-pastel-blue via-pastel-teal to-pastel-mint -translate-y-1/2 rounded-full shadow-soft" />

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
              {[
                { step: 1, title: 'Apply', desc: 'Complete our 15-minute application', color: 'bg-gradient-to-br from-pastel-blue to-pastel-teal', icon: '📝' },
                { step: 2, title: 'Interview', desc: 'Chat with our friendly team', color: 'bg-gradient-to-br from-pastel-teal to-pastel-mint', icon: '💬' },
                { step: 3, title: 'Background Check', desc: 'Quick and secure verification', color: 'bg-gradient-to-br from-pastel-mint to-pastel-blue', icon: '✅' },
                { step: 4, title: 'Start Working', desc: 'Begin making a difference', color: 'bg-gradient-to-br from-pastel-blue to-pastel-teal', icon: '🎉' }
              ].map((item, i) => (
                <div key={i} className="relative group">
                  <div className="bg-background-card p-10 rounded-card border-2 border-pastel-blue/50 shadow-soft hover:shadow-hover hover:scale-105 transition-all duration-300">
                    <div className={`w-20 h-20 ${item.color} rounded-icon flex items-center justify-center text-text-primary text-3xl font-semibold mb-6 shadow-soft mx-auto relative overflow-hidden group-hover:scale-110 transition-transform`}>
                      <span className="relative z-10 text-4xl">{item.icon}</span>
                      <div className="absolute inset-0 bg-background-card/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-2 text-center">
                      Step {item.step}
                    </div>
                    <h3 className="text-2xl font-semibold text-text-primary mb-4 text-center">
                      {item.title}
                    </h3>
                    <p className="text-text-secondary font-normal text-center leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  
                  {/* Connecting arrow (hidden on mobile) */}
                  {i < 3 && (
                    <div className="hidden lg:block absolute top-1/2 -right-4 -translate-y-1/2 z-10">
                      <div className="w-8 h-8 bg-pastel-teal rounded-full flex items-center justify-center shadow-soft">
                        <ArrowRight className="w-5 h-5 text-text-primary" />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Testimonials */}
      <div className="py-20 bg-background-card relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-72 h-72 bg-pastel-teal/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-pastel-mint/20 rounded-full blur-3xl" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-pastel-mint to-pastel-blue text-text-primary rounded-button font-semibold text-sm uppercase tracking-wider mb-6 shadow-soft">
              <Users className="w-4 h-4" />
              Testimonials
            </div>
            <h2 className="text-4xl md:text-5xl font-semibold text-text-primary mb-4">
              Hear From Our Caregivers
            </h2>
            <p className="text-xl text-text-secondary font-normal">
              Real stories from real people making a difference
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'Sarah M.',
                role: 'CNA • 2 years',
                quote: 'Best decision I ever made. The families I work with feel like my own.',
                rating: 5,
                color: 'bg-gradient-to-br from-pastel-blue to-pastel-teal',
                avatar: '👩‍⚕️'
              },
              {
                name: 'Michael T.',
                role: 'Companion • 6 months',
                quote: 'The flexible schedule lets me care for others while caring for my own family.',
                rating: 5,
                color: 'bg-gradient-to-br from-pastel-teal to-pastel-mint',
                avatar: '👨‍⚕️'
              },
              {
                name: 'Jennifer L.',
                role: 'Home Health Aide • 3 years',
                quote: 'The training and support here are incredible. I feel valued every day.',
                rating: 5,
                color: 'bg-gradient-to-br from-pastel-mint to-pastel-blue',
                avatar: '👩‍⚕️'
              }
            ].map((testimonial, i) => (
              <div
                key={i}
                className="group relative bg-background-card p-8 rounded-card border-2 border-border hover:shadow-2xl hover:scale-105 transition-all duration-300 overflow-hidden"
              >
                {/* Gradient overlay */}
                <div className={`absolute inset-0 ${testimonial.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
                
                {/* Avatar */}
                <div className="relative mb-6">
                  <div className={`w-20 h-20 ${testimonial.color} rounded-full flex items-center justify-center text-4xl shadow-soft mx-auto group-hover:scale-110 transition-transform`}>
                    {testimonial.avatar}
                  </div>
                </div>
                
                {/* Stars */}
                <div className="flex gap-1 mb-6 justify-center relative z-10">
                  {Array.from({ length: testimonial.rating }).map((_, i) => (
                    <svg key={i} className="w-6 h-6 text-amber-400 fill-current drop-shadow-sm" viewBox="0 0 20 20">
                      <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                    </svg>
                  ))}
                </div>
                
                {/* Quote */}
                <p className="text-text-primary font-normal italic text-lg mb-6 leading-relaxed text-center relative z-10">
                  "{testimonial.quote}"
                </p>
                
                {/* Author */}
                <div className="border-t-2 border-border pt-6 text-center relative z-10">
                  <div className="font-semibold text-text-primary text-lg">{testimonial.name}</div>
                  <div className="text-sm text-text-secondary font-normal mt-1">{testimonial.role}</div>
                </div>
                
                {/* Quote marks decoration */}
                <div className="absolute top-4 left-4 text-6xl text-pastel-blue opacity-20 font-serif">"</div>
                <div className="absolute bottom-4 right-4 text-6xl text-pastel-teal opacity-20 font-serif">"</div>
              </div>
            ))}
          </div>
          
          {/* Trust badges */}
          <div className="mt-16 flex flex-wrap justify-center gap-8 items-center">
            <div className="px-6 py-3 bg-gradient-to-r from-pastel-blue to-pastel-teal rounded-button shadow-soft">
              <div className="text-text-primary font-semibold text-center">
                <div className="text-3xl mb-1">500+</div>
                <div className="text-sm">Happy Caregivers</div>
              </div>
            </div>
            <div className="px-6 py-3 bg-gradient-to-r from-pastel-teal to-pastel-mint rounded-button shadow-soft">
              <div className="text-text-primary font-semibold text-center">
                <div className="text-3xl mb-1">4.9/5</div>
                <div className="text-sm">Satisfaction Rating</div>
              </div>
            </div>
            <div className="px-6 py-3 bg-gradient-to-r from-pastel-mint to-pastel-blue rounded-button shadow-soft">
              <div className="text-text-primary font-semibold text-center">
                <div className="text-3xl mb-1">15+</div>
                <div className="text-sm">Years in Business</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Final CTA */}
      <div className="py-24 bg-gradient-to-br from-pastel-blue via-pastel-teal to-pastel-mint relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-0 left-0 w-96 h-96 bg-background-card rounded-full blur-3xl animate-blob" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-background-card rounded-full blur-3xl animate-blob animation-delay-2000" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-background-card rounded-full blur-3xl animate-blob animation-delay-4000" />
        </div>
        
        {/* Floating hearts decoration */}
        <div className="absolute top-10 left-[15%] animate-float opacity-20">
          <Heart className="w-16 h-16 text-text-primary" fill="currentColor" />
        </div>
        <div className="absolute bottom-20 right-[20%] animate-float animation-delay-2000 opacity-20">
          <Heart className="w-12 h-12 text-text-primary" fill="currentColor" />
        </div>
        <div className="absolute top-1/3 right-[10%] animate-float animation-delay-3000 opacity-20">
          <Sparkles className="w-14 h-14 text-text-primary" />
        </div>
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-6 py-3 bg-background-card/90 backdrop-blur-sm text-text-primary rounded-button font-semibold text-sm uppercase tracking-wider mb-8 shadow-soft">
              <Sparkles className="w-5 h-5" />
              Join Our Team Today
            </div>
          </div>
          
          <h2 className="text-5xl md:text-6xl lg:text-7xl font-semibold text-text-primary mb-6 leading-tight">
            Ready to Begin
            <br />
            Your Journey?
          </h2>
          
          <p className="text-2xl md:text-3xl text-text-primary/80 font-normal mb-12 leading-relaxed">
            Join our team of compassionate caregivers today
          </p>
          
          <button
            onClick={onGetStarted}
            className="
              group inline-flex items-center gap-4 px-16 py-8
              bg-background-card text-text-primary
              text-2xl font-semibold
              rounded-button shadow-2xl
              hover:scale-110 hover:shadow-3xl
              transition-all duration-300
              border-2 border-background-card
              relative overflow-hidden
            "
          >
            <span className="relative z-10">Apply Now</span>
            <ArrowRight className="w-8 h-8 group-hover:translate-x-3 transition-transform relative z-10" />
            <div className="absolute inset-0 bg-gradient-to-r from-pastel-mint to-pastel-blue opacity-0 group-hover:opacity-20 transition-opacity" />
          </button>

          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-12">
            <div className="flex items-center gap-3 px-6 py-4 bg-background-card/80 backdrop-blur-sm rounded-button shadow-soft">
              <CheckCircle className="w-6 h-6 text-text-primary" />
              <span className="font-semibold text-text-primary text-lg">15 min application</span>
            </div>
            <div className="flex items-center gap-3 px-6 py-4 bg-background-card/80 backdrop-blur-sm rounded-button shadow-soft">
              <CheckCircle className="w-6 h-6 text-text-primary" />
              <span className="font-semibold text-text-primary text-lg">No fees ever</span>
            </div>
            <div className="flex items-center gap-3 px-6 py-4 bg-background-card/80 backdrop-blur-sm rounded-button shadow-soft">
              <CheckCircle className="w-6 h-6 text-text-primary" />
              <span className="font-semibold text-text-primary text-lg">Fast hiring process</span>
            </div>
          </div>
          
          {/* Additional trust elements */}
          <div className="mt-12 pt-12 border-t-2 border-background-card/30">
            <p className="text-text-primary/70 text-lg mb-4">Trusted by hundreds of caregivers in the Upstate</p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <svg key={i} className="w-8 h-8 text-amber-400 fill-current drop-shadow-lg" viewBox="0 0 20 20">
                  <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                </svg>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-background-card text-text-primary py-12 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <div className="flex items-center gap-3 mb-2">
                <Heart className="w-6 h-6 text-text-primary" />
                <span className="text-xl font-semibold">Visiting Angels</span>
              </div>
              <p className="text-text-secondary text-sm">
                Greenville & Anderson, SC
              </p>
            </div>
            <div className="text-text-secondary text-sm">
              © 2025 Visiting Angels. All rights reserved.
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-1000 {
          animation-delay: 1s;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-3000 {
          animation-delay: 3s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        .animation-delay-200 {
          animation-delay: 200ms;
        }
        .animation-delay-400 {
          animation-delay: 400ms;
        }
        .animation-delay-600 {
          animation-delay: 600ms;
        }
        @keyframes gradient {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient {
          animation: gradient 3s ease infinite;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};
