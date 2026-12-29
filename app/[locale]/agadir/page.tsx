import type { Metadata } from 'next';
import Image from 'next/image';
import { setRequestLocale } from 'next-intl/server';
import { AGADIR } from '@/lib/business-info';
import ReservationFlow from '@/components/reservation/ReservationFlow';
import { fetchAvailability } from '@/lib/availability';
import MapEmbed from '@/components/MapEmbed';
import { findGallery } from '@/lib/photos';

// Page recalculée à chaque visite : les créneaux viennent en direct de l'ERP.
export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isFr = locale === 'fr';

  return {
    title: isFr ? 'Padel Factory Agadir — Centre-ville' : 'Padel Factory Agadir — Downtown',
    description: isFr
      ? 'Réservez votre terrain au club Padel Factory Agadir. 4 terrains dernière génération au cœur d\'Agadir.'
      : 'Book your court at Padel Factory Agadir. 4 state-of-the-art courts in the heart of Agadir.',
  };
}

export default async function AgadirPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const isFr = locale === 'fr';
  const apiData = await fetchAvailability('agadir');
  const gallery = findGallery('photos/agadir', 15);

  return (
    <div>
      {/* Hero club */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden bg-black border-b border-white/10">
        <div className="absolute inset-0">
          <Image
            src="/photos/agadir-hero.jpeg"
            alt="Padel Factory Agadir"
            fill
            className="object-cover object-center"
            priority
          />
          <div className="absolute inset-0 bg-black/60" />
        </div>

        <div className="relative z-10 container-padel py-24 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.4em] text-brand-blue mb-4">
            {isFr ? "Centre-ville d'Agadir" : 'Downtown Agadir'}
          </p>
          <h1 className="heading-section mb-6">Padel Factory Agadir</h1>
          <p className="text-white/70 text-lg max-w-2xl mx-auto leading-relaxed">
            {isFr
              ? 'Notre club principal au cœur d\'Agadir : 4 terrains dernière génération, ambiance premium, communauté active toute la semaine.'
              : 'Our flagship club in the heart of Agadir: 4 state-of-the-art courts, premium atmosphere, active community all week long.'}
          </p>

          {/* Infos rapides */}
          <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            <Stat number="4" label={isFr ? 'Terrains' : 'Courts'} />
            <Stat number="9h30" label={isFr ? 'Ouverture' : 'Opens'} />
            <Stat number="23h" label={isFr ? 'Fermeture' : 'Closes'} />
            <Stat number="7/7" label={isFr ? 'Jours' : 'Days'} />
          </div>
        </div>
      </section>

      {/* Section infos pratiques + carte */}
      <section className="py-16 sm:py-20 border-b border-white/10">
        <div className="container-padel">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <InfoCard icon="📍" title={isFr ? 'Localisation' : 'Location'}>
              {AGADIR.address.street}, Agadir
              <br />
              <span className="text-white/50 text-xs">
                {isFr
                  ? 'Près de Café BORJ, Carrefour Cadi Ayad'
                  : 'Near Café BORJ, Carrefour Cadi Ayad'}
              </span>
            </InfoCard>
            <InfoCard icon="🅿️" title="Parking">
              {isFr ? 'Parking disponible à proximité' : 'Parking available nearby'}
            </InfoCard>
            <InfoCard icon="🚿" title={isFr ? 'Vestiaires' : 'Locker rooms'}>
              {isFr ? 'Vestiaires + douches sur place' : 'Lockers + showers on site'}
            </InfoCard>
            <InfoCard icon="🛒" title={isFr ? 'Shop & Café' : 'Shop & Café'}>
              {isFr ? 'Cafétéria + boutique de matériel' : 'Cafeteria + equipment shop'}
            </InfoCard>
          </div>

          {/* Carte Google Maps */}
          <MapEmbed
            query={AGADIR.googleMapsEmbedQuery}
            mapsUrl={AGADIR.googleMapsUrl}
            title={AGADIR.name}
            height={380}
          />
        </div>
      </section>

      {/* Galerie : affiche seulement les photos présentes dans public/photos */}
      {gallery.length > 0 && (
        <section className="py-16 sm:py-20 border-b border-white/10">
          <div className="container-padel">
            <h2 className="heading-section text-center mb-12">
              {isFr ? 'Le club en images' : 'The club in pictures'}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {gallery.map((src, i) => (
                <div
                  key={src}
                  className="relative aspect-square rounded-xl overflow-hidden bg-zinc-900 border border-white/10"
                >
                  <Image
                    src={src}
                    alt={`Padel Factory Agadir - Photo ${i + 1}`}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                    className="object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* RÉSERVATION */}
      <section id="reservation" className="py-16 sm:py-24 scroll-mt-24">
        <div className="container-padel max-w-5xl">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.4em] text-brand-lime mb-4">
              {isFr ? 'Réservation en ligne' : 'Online booking'}
            </p>
            <h2 className="heading-section">
              {isFr ? 'Réservez votre terrain' : 'Book your court'}
            </h2>
            <p className="mt-6 text-white/70 max-w-2xl mx-auto leading-relaxed">
              {isFr
                ? 'Choisissez votre date, votre créneau, votre terrain — votre demande est envoyée au club par WhatsApp pour confirmation.'
                : 'Pick your date, your slot, your court — your request is sent to the club via WhatsApp for confirmation.'}
            </p>
          </div>

          <ReservationFlow
            clubName={AGADIR.name}
            clubSlug={AGADIR.slug}
            totalCourts={AGADIR.courts}
            whatsappNumber={AGADIR.whatsapp}
            rentalPricePerRacket={AGADIR.pricing.racketRental}
            accent="blue"
            apiData={apiData}
          />
        </div>
      </section>
    </div>
  );
}

function Stat({ number, label }: { number: string; label: string }) {
  return (
    <div>
      <div className="text-2xl sm:text-3xl font-black text-brand-lime">{number}</div>
      <div className="text-[10px] uppercase tracking-widest text-white/50 mt-1">
        {label}
      </div>
    </div>
  );
}

function InfoCard({
  icon,
  title,
  children,
}: {
  icon: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card p-6">
      <div className="text-3xl mb-3">{icon}</div>
      <h3 className="font-bold uppercase tracking-wider text-sm mb-2">{title}</h3>
      <p className="text-sm text-white/70 leading-relaxed">{children}</p>
    </div>
  );
}
