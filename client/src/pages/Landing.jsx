import React from 'react';
import { useState } from 'react'
import AuthPanel from "../components/AuthPanel";


export default function Landing() {

    // useState allows a compnent to store and update information
      // IsLoginOpen track wheter the login screen is open or not
      // setIsLoginOpen is to update the state and causes react to re-render
      // the intial state is false because the login screen starts closed
      const [isLoginOpen, setIsLoginOpen] = useState(false);
     
  return (
   <main className='min-h-screen flex flex-col items-center justify-center bg-[url(/images/dinnerbg.jpeg)] bg-cover bg-center'>
         <div className='flex flex-col justify-center items-center gap-5 absolute inset-0 bg-darkbr/60'>
           <h1 className='font-impact text-5xl text-lightc'>
             CampusKitchen
           </h1>
           <p className='text-lightc font-bold text-2xl'> 
             where college meets cravings.
           </p>
   
           {/* When clicked the login use state is updated to true cause the screen to slide in */}
           <button onClick={() => setIsLoginOpen(true)} 
           className='text-lightc bg-borange text-2xl  font-bold shadow-2xl px-10 py-2  rounded-2xl'>
             get started
           </button>
         </div>
         {/*Renders the login component and passes to props :
         isOpen:: tells Login if it should be visible
         onClose: provides a function to update the useStae to clse the login screen */}
         <AuthPanel 
           isOpen={isLoginOpen}
           onClose={() => setIsLoginOpen(false)} />
           
       </main>
  )
}
