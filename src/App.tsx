import { useCallback, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { AdminPortalModal } from './components/AdminPortalModal';
import { BmiProteinCalculatorSection } from './components/BmiProteinCalculatorSection';
import {
  DietCoachDrawer,
  type DietCoachPrefill,
} from './components/DietCoachDrawer';
import { FacilitiesSection } from './components/FacilitiesSection';
import { FaqSection } from './components/FaqSection';
import { FeedbackSection } from './components/FeedbackSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { KineticMarquee } from './components/KineticMarquee';
import { LeaderboardSection } from './components/LeaderboardSection';
import { MemberPortalModal } from './components/MemberPortalModal';
import { MobileActionBar } from './components/MobileActionBar';
import {
  CursorSpotlight,
  ScrollProgressLaser,
} from './components/MotionPrimitives';
import { Navbar } from './components/Navbar';
import { PlansSection } from './components/PlansSection';
import { ReviewsGallerySection } from './components/ReviewsGallerySection';
import { ScheduleSection } from './components/ScheduleSection';
import { TrainersSection } from './components/TrainersSection';
import { TrialAndContactSection } from './components/TrialAndContactSection';
import { useGymStore } from './utils/gymStore';

/**
 * Root application shell for The Muscle Garage.
 * Orchestrates all public gym sections, Quick BMI & Protein Calculator,
 * Member Reviews & Feedback, Member Login Portal, Admin Panel, and AI Diet Coach.
 */
export default function App() {
  const trialNameInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedPlanInterest, setSelectedPlanInterest] = useState('');
  const [memberPortalOpen, setMemberPortalOpen] = useState(false);
  const [adminPortalOpen, setAdminPortalOpen] = useState(false);
  const [dietCoachOpen, setDietCoachOpen] = useState(false);
  const [dietCoachMemberName, setDietCoachMemberName] = useState<string | undefined>(
    undefined
  );
  const [dietCoachPrefill, setDietCoachPrefill] =
    useState<DietCoachPrefill | null>(null);

  const gymStore = useGymStore();

  const scrollToTrialForm = useCallback(() => {
    const target = document.getElementById('free-trial');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      trialNameInputRef.current?.focus({ preventScroll: true });
    }, 450);
  }, []);

  const handleSelectPlanForTrial = useCallback(
    (planLabel: string) => {
      setSelectedPlanInterest(planLabel);
      scrollToTrialForm();
    },
    [scrollToTrialForm]
  );

  const handleGenerateDietForMacros = useCallback(
    (prefill: DietCoachPrefill) => {
      setDietCoachPrefill(prefill);
      setDietCoachOpen(true);
    },
    []
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#050507] text-[#FAFAFA]">
        {/* Top-edge crimson scroll-progress laser */}
        <ScrollProgressLaser />

        {/* Desktop GPU-composited radial crimson cursor spotlight */}
        <CursorSpotlight />

        {/* Subtle ultra-fine noise grain texture across the dark obsidian canvas */}
        <div
          aria-hidden="true"
          className="obsidian-grain pointer-events-none fixed inset-0 z-0 opacity-[0.032]"
        />
        {/* Top-of-page radial crimson luxury spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[560px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(225,29,72,0.20),transparent_72%)]"
        />

        <div className="relative z-10">
          <Navbar
            onBookTrialClick={scrollToTrialForm}
            onMemberLoginClick={() => {
              void gymStore.refreshFromSupabase();
              setMemberPortalOpen(true);
            }}
          />

          <main>
            <HeroSection onBookTrialClick={scrollToTrialForm} />
            <KineticMarquee />
            <FacilitiesSection />
        <PlansSection onSelectPlanForTrial={handleSelectPlanForTrial} />
        <ScheduleSection />
        <TrainersSection />
        <ReviewsGallerySection />
        <LeaderboardSection
          entries={gymStore.leaderboard}
          activeMonthLabel={gymStore.activeLeaderboardMonth}
          onBookTrialClick={scrollToTrialForm}
        />
        <BmiProteinCalculatorSection
          onGenerateDietForMacros={handleGenerateDietForMacros}
        />
        <FeedbackSection
          reviews={gymStore.reviews}
          requireApproval={gymStore.requireReviewApproval}
          onSubmitReview={gymStore.submitReview}
        />
        <FaqSection />
        <TrialAndContactSection
          nameInputRef={trialNameInputRef}
          selectedPlanInterest={selectedPlanInterest}
          onClearPlanInterest={() => setSelectedPlanInterest('')}
          onEnquirySubmitted={gymStore.addEnquiry}
        />
      </main>

      <Footer
        onAdminLoginClick={() => {
          void gymStore.refreshFromSupabase();
          setAdminPortalOpen(true);
        }}
      />
      <MobileActionBar onBookTrialClick={scrollToTrialForm} />

      <DietCoachDrawer
        isOpen={dietCoachOpen}
        onOpen={() => setDietCoachOpen(true)}
        onClose={() => setDietCoachOpen(false)}
        onBookFreeTrial={scrollToTrialForm}
        memberName={dietCoachMemberName}
        prefillRequest={dietCoachPrefill}
      />

      <MemberPortalModal
        isOpen={memberPortalOpen}
        onClose={() => setMemberPortalOpen(false)}
        members={gymStore.members}
        authenticateMember={gymStore.authenticateMember}
        refreshFromSupabase={gymStore.refreshFromSupabase}
        onOpenDietCoach={(name) => {
          setDietCoachMemberName(name);
          setDietCoachOpen(true);
        }}
      />

        <AdminPortalModal
          isOpen={adminPortalOpen}
          onClose={() => setAdminPortalOpen(false)}
          store={gymStore}
        />
        </div>
      </div>
    </MotionConfig>
  );
}
