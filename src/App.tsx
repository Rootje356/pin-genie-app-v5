import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import './App.css'

type Variant = {
  title: string
  description: string
  keywords: string[]
  altText: string
  cta: string
  overlayText: string
  imageQuery?: string
  imageUrl?: string
}

type SavedPin = {
  id: string
  user_id: string
  topic: string
  title: string
  description: string
  keywords: string[]
  alt_text: string
  cta: string
  overlay_text: string
  image_url: string | null
  style: string
  created_at: string
}

type BrandKit = {
  id: string
  user_id: string
  brand_name: string | null
  website: string | null
  primary_color: string | null
  secondary_color: string | null
  tone: string | null
  default_cta: string | null
  logo_url: string | null
  created_at: string
  updated_at: string
}

type AppView =
  | 'create'
  | 'projects'
  | 'brandkit'

function App() {
  // ----------------------------------
  // AUTH
  // ----------------------------------

  const [user, setUser] =
    useState<User | null>(null)

  const [authMode, setAuthMode] =
    useState<'login' | 'signup'>('login')

  const [email, setEmail] =
    useState('')

  const [password, setPassword] =
    useState('')

  const [authLoading, setAuthLoading] =
    useState(false)

  const [authChecking, setAuthChecking] =
    useState(true)

  const [authError, setAuthError] =
    useState('')

  const [authMessage, setAuthMessage] =
    useState('')

  // ----------------------------------
  // NAVIGATION
  // ----------------------------------

  const [view, setView] =
    useState<AppView>('create')

  // ----------------------------------
  // PROJECTS
  // ----------------------------------

  const [savedPins, setSavedPins] =
    useState<SavedPin[]>([])

  const [
    projectsLoading,
    setProjectsLoading,
  ] = useState(false)

  const [
    projectsError,
    setProjectsError,
  ] = useState('')

  const [
    deletingId,
    setDeletingId,
  ] = useState<string | null>(null)

  const [
    projectDownloadingId,
    setProjectDownloadingId,
  ] = useState<string | null>(null)

  // ----------------------------------
  // BRAND KIT
  // ----------------------------------

  const [brandKit, setBrandKit] =
    useState<BrandKit | null>(null)

  const [
    brandName,
    setBrandName,
  ] = useState('')

  const [
    brandWebsite,
    setBrandWebsite,
  ] = useState('')

  const [
    primaryColor,
    setPrimaryColor,
  ] = useState('#7547e8')

  const [
    secondaryColor,
    setSecondaryColor,
  ] = useState('#f0c98e')

  const [
    brandTone,
    setBrandTone,
  ] = useState('Motivational')

  const [
    defaultCta,
    setDefaultCta,
  ] = useState('')

  const [
    logoUrl,
    setLogoUrl,
  ] = useState('')

  const [
    brandLoading,
    setBrandLoading,
  ] = useState(false)

  const [
    brandSaving,
    setBrandSaving,
  ] = useState(false)

  const [
    brandError,
    setBrandError,
  ] = useState('')

  const [
    brandMessage,
    setBrandMessage,
  ] = useState('')

  // ----------------------------------
  // PIN GENERATOR
  // ----------------------------------

  const [topic, setTopic] =
    useState('Healthy meal prep')

  const [audience, setAudience] =
    useState('Busy women 25–40')

  const [tone, setTone] =
    useState('Motivational')

  const [language, setLanguage] =
    useState('English')

  const [style, setStyle] =
    useState('Minimalist')

  const defaultVariants: Variant[] = [
    {
      title:
        '7 Healthy Meal Prep Ideas for Busy Weeks',

      description:
        'Make your week easier with these simple and healthy meal prep ideas.',

      keywords: [
        'healthy meal prep',
        'easy meal prep ideas',
        'meal prep for weight loss',
        'healthy lunch ideas',
        'weekly meal prep',
      ],

      altText:
        'Healthy meal prep containers with vegetables, rice and protein.',

      cta:
        'Save this for later!',

      overlayText:
        'HEALTHY MEAL PREP IDEAS',

      imageQuery:
        'healthy meal prep containers',

      imageUrl:
        'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&h=1350&q=85',
    },

    {
      title:
        'Easy Meal Prep Inspiration for a Healthier Week',

      description:
        'Get inspired with simple meal prep ideas that make healthy eating easier all week long.',

      keywords: [
        'meal prep inspiration',
        'healthy weekly meals',
        'easy healthy recipes',
        'meal prep ideas',
        'healthy food planning',
      ],

      altText:
        'Colorful healthy meals prepared in containers for the week.',

      cta:
        'Plan your week now!',

      overlayText:
        'EASY MEAL PREP',

      imageQuery:
        'colorful healthy meal prep',

      imageUrl:
        'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=900&h=1350&q=85',
    },

    {
      title:
        'The Meal Prep Ideas Busy Women Are Saving Right Now',

      description:
        'Discover practical meal prep ideas designed for busy schedules and healthier everyday eating.',

      keywords: [
        'busy women meal prep',
        'meal prep hacks',
        'healthy meals',
        'weekly food prep',
        'quick meal prep',
      ],

      altText:
        'Modern meal prep containers with healthy food on a kitchen counter.',

      cta:
        'Save these ideas!',

      overlayText:
        'MEAL PREP YOU NEED',

      imageQuery:
        'modern healthy meal prep kitchen',

      imageUrl:
        'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&h=1350&q=85',
    },
  ]

  const [variants, setVariants] =
    useState<Variant[]>(
      defaultVariants
    )

  const [
    selectedVariant,
    setSelectedVariant,
  ] = useState(0)

  const [loading, setLoading] =
    useState(false)

  const [
    downloading,
    setDownloading,
  ] = useState(false)

  const [saving, setSaving] =
    useState(false)

  const [
    saveMessage,
    setSaveMessage,
  ] = useState('')

  const [error, setError] =
    useState('')

  const currentVariant =
    variants[selectedVariant]

  // ----------------------------------
  // SESSION
  // ----------------------------------

  useEffect(() => {
    const checkSession =
      async () => {
        const {
          data: { session },
        } =
          await supabase.auth.getSession()

        setUser(
          session?.user ?? null
        )

        setAuthChecking(false)
      }

    checkSession()

    const {
      data: { subscription },
    } =
      supabase.auth.onAuthStateChange(
        (_event, session) => {
          setUser(
            session?.user ?? null
          )

          setAuthChecking(false)
        }
      )

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  // ----------------------------------
  // AUTH
  // ----------------------------------

  const handleAuth = async () => {
    try {
      setAuthLoading(true)
      setAuthError('')
      setAuthMessage('')

      if (!email.trim()) {
        throw new Error(
          'Please enter your email.'
        )
      }

      if (!password.trim()) {
        throw new Error(
          'Please enter your password.'
        )
      }

      if (password.length < 6) {
        throw new Error(
          'Password must be at least 6 characters.'
        )
      }

      if (authMode === 'signup') {
        const {
          data,
          error,
        } =
          await supabase.auth.signUp(
            {
              email,
              password,
            }
          )

        if (error) {
          throw error
        }

        if (data.session) {
          setUser(
            data.session.user
          )
        } else {
          setAuthMessage(
            'Account created. Check your email to confirm your account.'
          )
        }
      } else {
        const {
          data,
          error,
        } =
          await supabase.auth
            .signInWithPassword({
              email,
              password,
            })

        if (error) {
          throw error
        }

        setUser(data.user)
      }
    } catch (err) {
      console.error(
        'Auth error:',
        err
      )

      setAuthError(
        err instanceof Error
          ? err.message
          : 'Authentication failed.'
      )
    } finally {
      setAuthLoading(false)
    }
  }

  const handleLogout =
    async () => {
      try {
        await supabase.auth.signOut()

        setUser(null)
        setEmail('')
        setPassword('')
        setView('create')
      } catch (err) {
        console.error(
          'Logout error:',
          err
        )
      }
    }

  // ----------------------------------
  // BRAND KIT LOAD
  // ----------------------------------

  const loadBrandKit =
    async () => {
      if (!user) {
        return
      }

      try {
        setBrandLoading(true)
        setBrandError('')
        setBrandMessage('')

        const {
          data,
          error,
        } =
          await supabase
            .from('BrandKits')
            .select('*')
            .eq(
              'user_id',
              user.id
            )
            .order(
              'updated_at',
              {
                ascending: false,
              }
            )
            .limit(1)

        if (error) {
          throw error
        }

        const kit =
          data &&
          data.length > 0
            ? (data[0] as BrandKit)
            : null

        setBrandKit(kit)

        if (kit) {
          setBrandName(
            kit.brand_name || ''
          )

          setBrandWebsite(
            kit.website || ''
          )

          setPrimaryColor(
            kit.primary_color ||
              '#7547e8'
          )

          setSecondaryColor(
            kit.secondary_color ||
              '#f0c98e'
          )

          setBrandTone(
            kit.tone ||
              'Motivational'
          )

          setDefaultCta(
            kit.default_cta ||
              ''
          )

          setLogoUrl(
            kit.logo_url || ''
          )
        } else {
          setBrandName('')
          setBrandWebsite('')
          setPrimaryColor(
            '#7547e8'
          )
          setSecondaryColor(
            '#f0c98e'
          )
          setBrandTone(
            'Motivational'
          )
          setDefaultCta('')
          setLogoUrl('')
        }
      } catch (err) {
        console.error(
          'Load Brand Kit error:',
          err
        )

        setBrandError(
          err instanceof Error
            ? err.message
            : 'Could not load your Brand Kit.'
        )
      } finally {
        setBrandLoading(false)
      }
    }

  const openBrandKit =
    async () => {
      setView('brandkit')
      await loadBrandKit()
    }

  // ----------------------------------
  // SAVE BRAND KIT
  // ----------------------------------

  const saveBrandKit =
    async () => {
      try {
        setBrandSaving(true)
        setBrandError('')
        setBrandMessage('')

        if (!user) {
          throw new Error(
            'You must be logged in.'
          )
        }

        if (!brandName.trim()) {
          throw new Error(
            'Please enter a brand name.'
          )
        }

        const payload = {
          user_id: user.id,

          brand_name:
            brandName.trim(),

          website:
            brandWebsite.trim() ||
            null,

          primary_color:
            primaryColor,

          secondary_color:
            secondaryColor,

          tone:
            brandTone,

          default_cta:
            defaultCta.trim() ||
            null,

          logo_url:
            logoUrl.trim() ||
            null,

          updated_at:
            new Date().toISOString(),
        }

        if (brandKit?.id) {
          const {
            data,
            error,
          } =
            await supabase
              .from('BrandKits')
              .update(payload)
              .eq(
                'id',
                brandKit.id
              )
              .select()
              .single()

          if (error) {
            throw error
          }

          setBrandKit(
            data as BrandKit
          )
        } else {
          const {
            data,
            error,
          } =
            await supabase
              .from('BrandKits')
              .insert(payload)
              .select()
              .single()

          if (error) {
            throw error
          }

          setBrandKit(
            data as BrandKit
          )
        }

        setBrandMessage(
          '✓ Brand Kit saved successfully!'
        )
      } catch (err) {
        console.error(
          'Save Brand Kit error:',
          err
        )

        setBrandError(
          err instanceof Error
            ? err.message
            : 'The Brand Kit could not be saved.'
        )
      } finally {
        setBrandSaving(false)
      }
    }

  // ----------------------------------
  // APPLY BRAND KIT
  // ----------------------------------

  const applyBrandKit =
    () => {
      setTone(brandTone)

      if (defaultCta.trim()) {
        setVariants(
          (current) =>
            current.map(
              (variant) => ({
                ...variant,
                cta:
                  defaultCta.trim(),
              })
            )
        )
      }

      setView('create')

      setSaveMessage('')

      setError('')
    }

  // ----------------------------------
  // PROJECTS LOAD
  // ----------------------------------

  const loadSavedPins =
    async () => {
      try {
        setProjectsLoading(true)
        setProjectsError('')

        const {
          data,
          error,
        } =
          await supabase
            .from('Pins')
            .select('*')
            .order(
              'created_at',
              {
                ascending: false,
              }
            )

        if (error) {
          throw error
        }

        setSavedPins(
          (data || []) as SavedPin[]
        )
      } catch (err) {
        console.error(
          'Load projects error:',
          err
        )

        setProjectsError(
          err instanceof Error
            ? err.message
            : 'Could not load your saved Pins.'
        )
      } finally {
        setProjectsLoading(false)
      }
    }

  const openProjects =
    async () => {
      setView('projects')

      await loadSavedPins()
    }

  // ----------------------------------
  // OPEN SAVED PIN
  // ----------------------------------

  const openSavedPin = (
    pin: SavedPin
  ) => {
    const loadedVariant: Variant =
      {
        title:
          pin.title || '',

        description:
          pin.description || '',

        keywords:
          Array.isArray(
            pin.keywords
          )
            ? pin.keywords
            : [],

        altText:
          pin.alt_text || '',

        cta:
          pin.cta || '',

        overlayText:
          pin.overlay_text || '',

        imageUrl:
          pin.image_url ||
          undefined,
      }

    setTopic(
      pin.topic || ''
    )

    setStyle(
      pin.style ||
        'Minimalist'
    )

    setVariants([
      { ...loadedVariant },
      { ...loadedVariant },
      { ...loadedVariant },
    ])

    setSelectedVariant(0)
    setSaveMessage('')
    setError('')
    setView('create')
  }

  // ----------------------------------
  // DELETE SAVED PIN
  // ----------------------------------

  const deleteSavedPin =
    async (id: string) => {
      const confirmed =
        window.confirm(
          'Are you sure you want to delete this Pin?'
        )

      if (!confirmed) {
        return
      }

      try {
        setDeletingId(id)

        setProjectsError('')

        const { error } =
          await supabase
            .from('Pins')
            .delete()
            .eq(
              'id',
              id
            )

        if (error) {
          throw error
        }

        setSavedPins(
          (pins) =>
            pins.filter(
              (pin) =>
                pin.id !== id
            )
        )
      } catch (err) {
        console.error(
          'Delete Pin error:',
          err
        )

        setProjectsError(
          err instanceof Error
            ? err.message
            : 'The Pin could not be deleted.'
        )
      } finally {
        setDeletingId(null)
      }
    }

  // ----------------------------------
  // IMAGES
  // ----------------------------------

  const findImage = async (
    imageQuery: string,
    index: number
  ) => {
    try {
      const response =
        await fetch(
          `/api/image?query=${encodeURIComponent(
            imageQuery
          )}&index=${index}`
        )

      if (!response.ok) {
        return ''
      }

      const data =
        await response.json()

      return (
        data.imageUrl || ''
      )
    } catch (error) {
      console.error(
        'Image search error:',
        error
      )

      return ''
    }
  }

  // ----------------------------------
  // GENERATE CONTENT
  // ----------------------------------

  const generateContent =
    async () => {
      if (!topic.trim()) {
        setError(
          'Please enter a topic.'
        )

        return
      }

      try {
        setLoading(true)

        setError('')

        setSaveMessage('')

        const response =
          await fetch(
            '/api/generate',
            {
              method: 'POST',

              headers: {
                'Content-Type':
                  'application/json',
              },

              body:
                JSON.stringify({
                  topic,
                  audience,
                  tone,
                  language,
                  style,
                }),
            }
          )

        const responseText =
          await response.text()

        if (!responseText) {
          throw new Error(
            'The AI server returned an empty response.'
          )
        }

        let data

        try {
          data =
            JSON.parse(
              responseText
            )
        } catch {
          throw new Error(
            `Invalid server response: ${responseText}`
          )
        }

        if (!response.ok) {
          throw new Error(
            data?.error ||
              'Generation failed'
          )
        }

        if (
          !Array.isArray(
            data.variants
          ) ||
          data.variants.length <
            1
        ) {
          throw new Error(
            'The AI did not return any variants.'
          )
        }

        const generatedVariants: Variant[] =
          data.variants

        const variantsWithImages =
          await Promise.all(
            generatedVariants.map(
              async (
                variant,
                index
              ) => {
                const imageQuery =
                  variant.imageQuery ||
                  topic

                const imageUrl =
                  await findImage(
                    imageQuery,
                    index
                  )

                return {
                  ...variant,

                  cta:
                    defaultCta.trim()
                      ? defaultCta.trim()
                      : variant.cta,

                  imageUrl:
                    imageUrl ||
                    defaultVariants[
                      index %
                        defaultVariants.length
                    ].imageUrl,
                }
              }
            )
          )

        setVariants(
          variantsWithImages
        )

        setSelectedVariant(0)
      } catch (err) {
        console.error(
          'Generate error:',
          err
        )

        setError(
          err instanceof Error
            ? err.message
            : 'Something went wrong while generating the content.'
        )
      } finally {
        setLoading(false)
      }
    }

  // ----------------------------------
  // EDIT VARIANT
  // ----------------------------------

  const updateCurrentVariant = (
    field: keyof Variant,
    value:
      | string
      | string[]
  ) => {
    setSaveMessage('')

    setVariants(
      (current) =>
        current.map(
          (
            variant,
            index
          ) =>
            index ===
            selectedVariant
              ? {
                  ...variant,
                  [field]:
                    value,
                }
              : variant
        )
    )
  }

  // ----------------------------------
  // SAVE PIN
  // ----------------------------------

  const saveSelectedPin =
    async () => {
      try {
        setSaving(true)

        setError('')

        setSaveMessage('')

        if (!user) {
          throw new Error(
            'You must be logged in to save a Pin.'
          )
        }

        const variant =
          variants[
            selectedVariant
          ]

        if (!variant) {
          throw new Error(
            'No Pin variant selected.'
          )
        }

        const {
          error: saveError,
        } =
          await supabase
            .from('Pins')
            .insert({
              user_id:
                user.id,

              topic,

              title:
                variant.title,

              description:
                variant.description,

              keywords:
                variant.keywords,

              alt_text:
                variant.altText,

              cta:
                variant.cta,

              overlay_text:
                variant.overlayText,

              image_url:
                variant.imageUrl ||
                null,

              style,
            })

        if (saveError) {
          throw saveError
        }

        setSaveMessage(
          '✓ Pin saved successfully!'
        )
      } catch (err) {
        console.error(
          'Save Pin error:',
          err
        )

        setError(
          err instanceof Error
            ? err.message
            : 'The Pin could not be saved.'
        )
      } finally {
        setSaving(false)
      }
    }

  // ----------------------------------
  // PNG CREATOR
  // ----------------------------------

  const downloadPinData =
    async (
      pinTopic: string,
      variant: Variant,
      number = 1
    ) => {
      if (!variant.imageUrl) {
        throw new Error(
          'No image is available for this Pin.'
        )
      }

      const canvas =
        document.createElement(
          'canvas'
        )

      canvas.width = 1000
      canvas.height = 1500

      const ctx =
        canvas.getContext(
          '2d'
        )

      if (!ctx) {
        throw new Error(
          'Your browser does not support canvas.'
        )
      }

      const image =
        new Image()

      image.crossOrigin =
        'anonymous'

      await new Promise<void>(
        (
          resolve,
          reject
        ) => {
          image.onload =
            () => resolve()

          image.onerror =
            () =>
              reject(
                new Error(
                  'The Pin image could not be loaded.'
                )
              )

          image.src =
            variant.imageUrl!
        }
      )

      const canvasRatio =
        canvas.width /
        canvas.height

      const imageRatio =
        image.width /
        image.height

      let sourceX = 0
      let sourceY = 0
      let sourceWidth =
        image.width
      let sourceHeight =
        image.height

      if (
        imageRatio >
        canvasRatio
      ) {
        sourceWidth =
          image.height *
          canvasRatio

        sourceX =
          (image.width -
            sourceWidth) /
          2
      } else {
        sourceHeight =
          image.width /
          canvasRatio

        sourceY =
          (image.height -
            sourceHeight) /
          2
      }

      ctx.drawImage(
        image,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        0,
        0,
        canvas.width,
        canvas.height
      )

      const gradient =
        ctx.createLinearGradient(
          0,
          0,
          0,
          canvas.height
        )

      gradient.addColorStop(
        0,
        'rgba(0,0,0,0.08)'
      )

      gradient.addColorStop(
        0.45,
        'rgba(0,0,0,0.12)'
      )

      gradient.addColorStop(
        1,
        'rgba(0,0,0,0.72)'
      )

      ctx.fillStyle =
        gradient

      ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
      )

      ctx.fillStyle =
        'white'

      ctx.font =
        '600 30px Arial, sans-serif'

      ctx.textAlign =
        'left'

      ctx.fillText(
        brandName
          ? brandName.toUpperCase()
          : 'PINGENIE',
        80,
        95
      )

      const drawWrappedText =
        (
          text: string,
          x: number,
          y: number,
          maxWidth: number,
          lineHeight: number
        ) => {
          const words =
            text.split(' ')

          let line = ''

          let currentY = y

          for (
            let i = 0;
            i <
            words.length;
            i++
          ) {
            const testLine =
              line +
              words[i] +
              ' '

            const metrics =
              ctx.measureText(
                testLine
              )

            if (
              metrics.width >
                maxWidth &&
              line
            ) {
              ctx.fillText(
                line.trim(),
                x,
                currentY
              )

              line =
                words[i] +
                ' '

              currentY +=
                lineHeight
            } else {
              line =
                testLine
            }
          }

          if (line) {
            ctx.fillText(
              line.trim(),
              x,
              currentY
            )
          }

          return currentY
        }

      ctx.fillStyle =
        'white'

      ctx.font =
        'bold 82px Arial, sans-serif'

      const headline =
        variant.overlayText ||
        variant.title

      const titleEndY =
        drawWrappedText(
          headline.toUpperCase(),
          80,
          1030,
          840,
          95
        )

      const ctaY =
        titleEndY + 80

      ctx.font =
        '600 32px Arial, sans-serif'

      const ctaText =
        variant.cta ||
        defaultCta ||
        'Save this for later!'

      const ctaMetrics =
        ctx.measureText(
          ctaText
        )

      const ctaWidth =
        Math.min(
          ctaMetrics.width +
            50,
          840
        )

      ctx.fillStyle =
        primaryColor ||
        'rgba(255,255,255,0.94)'

      ctx.beginPath()

      ctx.roundRect(
        80,
        ctaY - 45,
        ctaWidth,
        65,
        15
      )

      ctx.fill()

      ctx.fillStyle =
        '#ffffff'

      ctx.fillText(
        ctaText,
        105,
        ctaY
      )

      const blob =
        await new Promise<Blob | null>(
          (resolve) => {
            canvas.toBlob(
              resolve,
              'image/png',
              1
            )
          }
        )

      if (!blob) {
        throw new Error(
          'Could not create the PNG.'
        )
      }

      const url =
        URL.createObjectURL(
          blob
        )

      const link =
        document.createElement(
          'a'
        )

      const safeTopic =
        pinTopic
          .toLowerCase()
          .replace(
            /[^a-z0-9]+/g,
            '-'
          )
          .replace(
            /^-|-$/g,
            ''
          )

      link.href = url

      link.download =
        `pingenie-${
          safeTopic ||
          'pin'
        }-${number}.png`

      document.body.appendChild(
        link
      )

      link.click()
      link.remove()

      setTimeout(() => {
        URL.revokeObjectURL(
          url
        )
      }, 1000)
    }

  const downloadSelectedPin =
    async () => {
      try {
        setDownloading(true)
        setError('')

        await downloadPinData(
          topic,
          variants[
            selectedVariant
          ],
          selectedVariant + 1
        )
      } catch (err) {
        console.error(
          'Download error:',
          err
        )

        setError(
          err instanceof Error
            ? err.message
            : 'The Pin could not be downloaded.'
        )
      } finally {
        setDownloading(false)
      }
    }

  const downloadSavedPin =
    async (
      pin: SavedPin
    ) => {
      try {
        setProjectDownloadingId(
          pin.id
        )

        setProjectsError('')

        await downloadPinData(
          pin.topic,
          {
            title:
              pin.title,

            description:
              pin.description,

            keywords:
              pin.keywords,

            altText:
              pin.alt_text,

            cta:
              pin.cta,

            overlayText:
              pin.overlay_text,

            imageUrl:
              pin.image_url ||
              undefined,
          }
        )
      } catch (err) {
        console.error(
          'Project download error:',
          err
        )

        setProjectsError(
          err instanceof Error
            ? err.message
            : 'The Pin could not be downloaded.'
        )
      } finally {
        setProjectDownloadingId(
          null
        )
      }
    }

  // ----------------------------------
  // AUTH LOADING
  // ----------------------------------

  if (authChecking) {
    return (
      <div className="authPage">
        <div className="authCard">
          <div className="authLogo">
            P
          </div>

          <h1>PinGenie</h1>

          <p>
            Loading your account...
          </p>
        </div>
      </div>
    )
  }

  // ----------------------------------
  // LOGIN
  // ----------------------------------

  if (!user) {
    return (
      <div className="authPage">
        <div className="authCard">
          <div className="authLogo">
            P
          </div>

          <h1>
            PinGenie
          </h1>

          <p>
            Pinterest AI Studio
          </p>

          <div className="authTabs">
            <button
              className={
                authMode ===
                'login'
                  ? 'authTab activeAuthTab'
                  : 'authTab'
              }
              onClick={() => {
                setAuthMode(
                  'login'
                )

                setAuthError('')
                setAuthMessage('')
              }}
            >
              Login
            </button>

            <button
              className={
                authMode ===
                'signup'
                  ? 'authTab activeAuthTab'
                  : 'authTab'
              }
              onClick={() => {
                setAuthMode(
                  'signup'
                )

                setAuthError('')
                setAuthMessage('')
              }}
            >
              Sign Up
            </button>
          </div>

          <label>Email</label>

          <input
            type="email"
            value={email}
            onChange={(e) =>
              setEmail(
                e.target.value
              )
            }
            placeholder="you@example.com"
          />

          <label>
            Password
          </label>

          <input
            type="password"
            value={password}
            onChange={(e) =>
              setPassword(
                e.target.value
              )
            }
            placeholder="Minimum 6 characters"
          />

          <button
            className="authButton"
            onClick={
              handleAuth
            }
            disabled={
              authLoading
            }
          >
            {authLoading
              ? 'Please wait...'
              : authMode ===
                  'login'
                ? 'Login'
                : 'Create account'}
          </button>

          {authError && (
            <p className="authError">
              {authError}
            </p>
          )}

          {authMessage && (
            <p className="authMessage">
              {authMessage}
            </p>
          )}
        </div>
      </div>
    )
  }

  // ----------------------------------
  // MAIN APP
  // ----------------------------------

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logoArea">
          <div className="logoIcon">
            P
          </div>

          <div>
            <h2>PinGenie</h2>

            <span>
              Pinterest AI Studio
            </span>
          </div>
        </div>

        <nav>
          <button>
            ⌂ Dashboard
          </button>

          <button
            className={
              view === 'create'
                ? 'active'
                : ''
            }
            onClick={() =>
              setView('create')
            }
          >
            ✦ Create Pin
          </button>

          <button
            className={
              view === 'projects'
                ? 'active'
                : ''
            }
            onClick={
              openProjects
            }
          >
            ▣ Projects
          </button>

          <button>
            ▦ Templates
          </button>

          <button
            className={
              view === 'brandkit'
                ? 'active'
                : ''
            }
            onClick={
              openBrandKit
            }
          >
            ◇ Brand Kit
          </button>

          <button>
            ◫ Analytics
          </button>
        </nav>

        <div className="proBox">
          <strong>
            👤 Account
          </strong>

          <p
            style={{
              wordBreak:
                'break-all',
            }}
          >
            {user.email}
          </p>

          <button
            onClick={
              handleLogout
            }
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="main">

        {/* ----------------------------------
            BRAND KIT
        ---------------------------------- */}

        {view ===
          'brandkit' && (
          <>
            <header>
              <div>
                <h1>
                  ◇ Brand Kit
                </h1>

                <p>
                  Create a consistent brand style for your Pins.
                </p>
              </div>

              <button
                className="purpleButton"
                onClick={
                  saveBrandKit
                }
                disabled={
                  brandSaving
                }
              >
                {brandSaving
                  ? 'Saving...'
                  : 'Save Brand Kit'}
              </button>
            </header>

            <div className="brandKitPage">

              {brandLoading ? (
                <div className="projectsStatus">
                  Loading your Brand Kit...
                </div>
              ) : (
                <div className="brandKitLayout">

                  <section className="brandKitCard">
                    <h2>
                      Brand Identity
                    </h2>

                    <p className="sectionDescription">
                      These settings help keep your Pinterest content consistent.
                    </p>

                    <label>
                      Brand Name
                    </label>

                    <input
                      value={
                        brandName
                      }
                      onChange={(e) =>
                        setBrandName(
                          e.target.value
                        )
                      }
                      placeholder="PinGenie"
                    />

                    <label>
                      Website
                    </label>

                    <input
                      value={
                        brandWebsite
                      }
                      onChange={(e) =>
                        setBrandWebsite(
                          e.target.value
                        )
                      }
                      placeholder="https://example.com"
                    />

                    <label>
                      Logo URL
                    </label>

                    <input
                      value={
                        logoUrl
                      }
                      onChange={(e) =>
                        setLogoUrl(
                          e.target.value
                        )
                      }
                      placeholder="https://..."
                    />

                    <label>
                      Tone of Voice
                    </label>

                    <select
                      value={
                        brandTone
                      }
                      onChange={(e) =>
                        setBrandTone(
                          e.target.value
                        )
                      }
                    >
                      <option>
                        Motivational
                      </option>

                      <option>
                        Friendly
                      </option>

                      <option>
                        Professional
                      </option>

                      <option>
                        Luxury
                      </option>

                      <option>
                        Educational
                      </option>
                    </select>

                    <label>
                      Default CTA
                    </label>

                    <input
                      value={
                        defaultCta
                      }
                      onChange={(e) =>
                        setDefaultCta(
                          e.target.value
                        )
                      }
                      placeholder="Save this for later!"
                    />
                  </section>

                  <section className="brandKitCard">
                    <h2>
                      Brand Colors
                    </h2>

                    <p className="sectionDescription">
                      Choose the colors you want to use across your brand.
                    </p>

                    <div className="brandColorRow">
                      <div>
                        <label>
                          Primary Color
                        </label>

                        <input
                          type="color"
                          value={
                            primaryColor
                          }
                          onChange={(e) =>
                            setPrimaryColor(
                              e.target.value
                            )
                          }
                        />
                      </div>

                      <input
                        value={
                          primaryColor
                        }
                        onChange={(e) =>
                          setPrimaryColor(
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <div className="brandColorRow">
                      <div>
                        <label>
                          Secondary Color
                        </label>

                        <input
                          type="color"
                          value={
                            secondaryColor
                          }
                          onChange={(e) =>
                            setSecondaryColor(
                              e.target.value
                            )
                          }
                        />
                      </div>

                      <input
                        value={
                          secondaryColor
                        }
                        onChange={(e) =>
                          setSecondaryColor(
                            e.target.value
                          )
                        }
                      />
                    </div>

                    <div
                      className="brandPreview"
                      style={{
                        background:
                          primaryColor,
                      }}
                    >
                      {logoUrl && (
                        <img
                          src={
                            logoUrl
                          }
                          alt=""
                          className="brandPreviewLogo"
                        />
                      )}

                      <span>
                        {brandName ||
                          'YOUR BRAND'}
                      </span>

                      <h2>
                        Your Pinterest Pin
                      </h2>

                      <button
                        style={{
                          background:
                            secondaryColor,
                        }}
                      >
                        {defaultCta ||
                          'Save this Pin'}
                      </button>
                    </div>

                    <button
                      className="applyBrandButton"
                      onClick={
                        applyBrandKit
                      }
                    >
                      Apply Brand Kit to Create Pin
                    </button>
                  </section>
                </div>
              )}

              {brandError && (
                <div className="projectsError">
                  {brandError}
                </div>
              )}

              {brandMessage && (
                <p className="saveMessage">
                  {brandMessage}
                </p>
              )}
            </div>
          </>
        )}

        {/* ----------------------------------
            PROJECTS
        ---------------------------------- */}

        {view ===
          'projects' && (
          <>
            <header>
              <div>
                <h1>
                  ▣ Projects
                </h1>

                <p>
                  Your saved Pinterest Pins.
                </p>
              </div>

              <button
                className="purpleButton"
                onClick={() =>
                  setView(
                    'create'
                  )
                }
              >
                + Create Pin
              </button>
            </header>

            <div className="projectsPage">

              {projectsLoading && (
                <div className="projectsStatus">
                  Loading your Pins...
                </div>
              )}

              {projectsError && (
                <div className="projectsError">
                  {projectsError}
                </div>
              )}

              {!projectsLoading &&
                !projectsError &&
                savedPins.length ===
                  0 && (
                  <div className="emptyProjects">
                    <div className="emptyProjectsIcon">
                      ▣
                    </div>

                    <h2>
                      No saved Pins yet
                    </h2>

                    <p>
                      Create and save a Pin to see it here.
                    </p>

                    <button
                      className="purpleButton"
                      onClick={() =>
                        setView(
                          'create'
                        )
                      }
                    >
                      Create your first Pin
                    </button>
                  </div>
                )}

              {!projectsLoading &&
                savedPins.length >
                  0 && (
                  <div className="projectsGrid">

                    {savedPins.map(
                      (pin) => (
                        <article
                          className="projectCard"
                          key={
                            pin.id
                          }
                        >
                          <div
                            className="projectImage"
                            style={{
                              backgroundImage: `
                                linear-gradient(
                                  to bottom,
                                  rgba(0,0,0,0.04),
                                  rgba(0,0,0,0.62)
                                ),
                                url("${pin.image_url || ''}")
                              `,
                            }}
                          >
                            <div className="projectOverlay">
                              <h2>
                                {
                                  pin.overlay_text
                                }
                              </h2>

                              <span>
                                {
                                  pin.cta
                                }
                              </span>
                            </div>
                          </div>

                          <div className="projectContent">

                            <div className="projectMeta">
                              <span className="projectStyle">
                                {
                                  pin.style
                                }
                              </span>

                              <small>
                                {new Date(
                                  pin.created_at
                                ).toLocaleDateString()}
                              </small>
                            </div>

                            <h3>
                              {
                                pin.title
                              }
                            </h3>

                            <p>
                              {
                                pin.description
                              }
                            </p>

                            <div className="projectActions">

                              <button
                                onClick={() =>
                                  openSavedPin(
                                    pin
                                  )
                                }
                              >
                                ✎ Open
                              </button>

                              <button
                                onClick={() =>
                                  downloadSavedPin(
                                    pin
                                  )
                                }
                                disabled={
                                  projectDownloadingId ===
                                  pin.id
                                }
                              >
                                {projectDownloadingId ===
                                pin.id
                                  ? 'Downloading...'
                                  : '↓ Download'}
                              </button>

                              <button
                                className="deleteButton"
                                onClick={() =>
                                  deleteSavedPin(
                                    pin.id
                                  )
                                }
                                disabled={
                                  deletingId ===
                                  pin.id
                                }
                              >
                                {deletingId ===
                                pin.id
                                  ? 'Deleting...'
                                  : 'Delete'}
                              </button>

                            </div>
                          </div>
                        </article>
                      )
                    )}

                  </div>
                )}
            </div>
          </>
        )}

        {/* ----------------------------------
            CREATE PIN
        ---------------------------------- */}

        {view ===
          'create' && (
          <>
            <header>
              <div>
                <h1>
                  ✨ Create new Pin
                </h1>

                <p>
                  AI generates engaging Pinterest Pins and SEO content.
                </p>
              </div>

              <button
                className="purpleButton"
                onClick={
                  generateContent
                }
                disabled={
                  loading
                }
              >
                {loading
                  ? 'Generating...'
                  : 'Generate →'}
              </button>
            </header>

            <div className="workspace">

              <section className="settings">

                <h3>
                  1. Pin Details
                </h3>

                <label>
                  Topic / Keyword
                </label>

                <input
                  value={
                    topic
                  }
                  onChange={(e) =>
                    setTopic(
                      e.target.value
                    )
                  }
                />

                <label>
                  Target Audience
                </label>

                <input
                  value={
                    audience
                  }
                  onChange={(e) =>
                    setAudience(
                      e.target.value
                    )
                  }
                />

                <label>
                  Tone of Voice
                </label>

                <select
                  value={tone}
                  onChange={(e) =>
                    setTone(
                      e.target.value
                    )
                  }
                >
                  <option>
                    Motivational
                  </option>

                  <option>
                    Friendly
                  </option>

                  <option>
                    Professional
                  </option>

                  <option>
                    Luxury
                  </option>

                  <option>
                    Educational
                  </option>
                </select>

                <label>
                  Language
                </label>

                <select
                  value={
                    language
                  }
                  onChange={(e) =>
                    setLanguage(
                      e.target.value
                    )
                  }
                >
                  <option>
                    English
                  </option>

                  <option>
                    Dutch
                  </option>

                  <option>
                    Spanish
                  </option>

                  <option>
                    French
                  </option>
                </select>

                <label>
                  Pin Style
                </label>

                <div className="styleButtons">
                  {[
                    'Minimalist',
                    'Luxury',
                    'Bold',
                    'Colorful',
                  ].map(
                    (item) => (
                      <button
                        key={
                          item
                        }
                        type="button"
                        className={
                          style ===
                          item
                            ? 'styleActive'
                            : ''
                        }
                        onClick={() =>
                          setStyle(
                            item
                          )
                        }
                      >
                        {
                          item
                        }
                      </button>
                    )
                  )}
                </div>

                {brandKit && (
                  <div className="brandAppliedBox">
                    <strong>
                      ◇ Brand Kit active
                    </strong>

                    <span>
                      {brandName}
                    </span>
                  </div>
                )}

                <button
                  className="generateButton"
                  onClick={
                    generateContent
                  }
                  disabled={
                    loading
                  }
                >
                  {loading
                    ? '✨ Generating 3 Variants...'
                    : '✨ Generate 3 Variants'}
                </button>

                {error && (
                  <p className="generatorError">
                    {error}
                  </p>
                )}
              </section>

              <section className="results">

                <div>
                  <h3>
                    2. Your Pin Variants
                  </h3>

                  <p className="sectionDescription">
                    Select a Pin to view and edit its SEO content.
                  </p>
                </div>

                <div className="pinGrid">

                  {variants.map(
                    (
                      variant,
                      index
                    ) => (
                      <div
                        key={
                          index
                        }
                        className={`pin ${
                          selectedVariant ===
                          index
                            ? 'selectedPin'
                            : ''
                        }`}
                        onClick={() => {
                          setSelectedVariant(
                            index
                          )

                          setSaveMessage(
                            ''
                          )
                        }}
                        style={{
                          cursor:
                            'pointer',

                          backgroundImage: `
                            linear-gradient(
                              to bottom,
                              rgba(255,255,255,0.75),
                              rgba(0,0,0,0.18)
                            ),
                            url("${variant.imageUrl}")
                          `,

                          backgroundSize:
                            'cover',

                          backgroundPosition:
                            'center',

                          outline:
                            selectedVariant ===
                            index
                              ? `3px solid ${primaryColor}`
                              : 'none',

                          outlineOffset:
                            '3px',
                        }}
                      >
                        <div className="pinText">

                          <span>
                            {index +
                              1}
                          </span>

                          <h2>
                            {
                              variant.overlayText
                            }
                          </h2>

                          <small
                            style={
                              brandKit
                                ? {
                                    background:
                                      secondaryColor,
                                  }
                                : undefined
                            }
                          >
                            {
                              variant.cta
                            }
                          </small>

                        </div>
                      </div>
                    )
                  )}

                </div>

                <div className="seoCard">

                  <h3>
                    3. SEO Content — Variant{' '}
                    {selectedVariant +
                      1}
                  </h3>

                  <label>
                    SEO Title
                  </label>

                  <input
                    value={
                      currentVariant.title
                    }
                    onChange={(e) =>
                      updateCurrentVariant(
                        'title',
                        e.target.value
                      )
                    }
                  />

                  <label>
                    Description
                  </label>

                  <textarea
                    value={
                      currentVariant.description
                    }
                    onChange={(e) =>
                      updateCurrentVariant(
                        'description',
                        e.target.value
                      )
                    }
                  />

                  <label>
                    Keywords
                  </label>

                  <div className="keywordList">

                    {currentVariant.keywords.map(
                      (
                        keyword,
                        index
                      ) => (
                        <span
                          key={`${keyword}-${index}`}
                        >
                          {
                            keyword
                          }
                        </span>
                      )
                    )}

                  </div>

                  <label>
                    Alt Text
                  </label>

                  <input
                    value={
                      currentVariant.altText
                    }
                    onChange={(e) =>
                      updateCurrentVariant(
                        'altText',
                        e.target.value
                      )
                    }
                  />

                  <label>
                    Call to Action
                  </label>

                  <input
                    value={
                      currentVariant.cta
                    }
                    onChange={(e) =>
                      updateCurrentVariant(
                        'cta',
                        e.target.value
                      )
                    }
                  />

                  <label>
                    Overlay Text
                  </label>

                  <input
                    value={
                      currentVariant.overlayText
                    }
                    onChange={(e) =>
                      updateCurrentVariant(
                        'overlayText',
                        e.target.value
                      )
                    }
                  />

                  <div className="bottomButtons">

                    <button
                      onClick={
                        generateContent
                      }
                      disabled={
                        loading
                      }
                    >
                      {loading
                        ? 'Generating...'
                        : '↻ Generate New Variants'}
                    </button>

                    <button
                      onClick={
                        saveSelectedPin
                      }
                      disabled={
                        saving
                      }
                    >
                      {saving
                        ? 'Saving...'
                        : '💾 Save Pin'}
                    </button>

                    <button
                      className="purpleButton"
                      onClick={
                        downloadSelectedPin
                      }
                      disabled={
                        downloading
                      }
                    >
                      {downloading
                        ? 'Preparing PNG...'
                        : '↓ Download Selected Pin'}
                    </button>

                  </div>

                  {saveMessage && (
                    <p className="saveMessage">
                      {saveMessage}
                    </p>
                  )}

                </div>
              </section>
            </div>
          </>
        )}

      </main>
    </div>
  )
}

export default App