import BasePortal from './components/BasePortal.jsx'
import OverLayInfo from './components/OverLayInfo.jsx'
function App() {

  return (
    <div className='relative w-screen h-screen overflow-hidden'>
      <BasePortal />
      <OverLayInfo />
    </div>
  )
}

export default App