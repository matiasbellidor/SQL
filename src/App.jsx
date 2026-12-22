import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import Dashboard from './pages/Dashboard.jsx';
import IntroSplash from './components/IntroSplash.jsx';
import Toaster from './components/Toaster.jsx';

export default function App() {
  return (
    // LazyMotion with domAnimation is enough for enter/exit animations and weighs far less than the full bundle.
    // reducedMotion="user": animations respect the system "reduce motion" setting.
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <Dashboard />
        <Toaster />
        <IntroSplash />
      </MotionConfig>
    </LazyMotion>
  );
}
