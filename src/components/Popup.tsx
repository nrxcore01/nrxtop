import React, { useState, useEffect } from 'react';

interface PopupProps {
  title: string;
  message: string;
  duration?: number; // Optional duration in milliseconds
  onDismiss?: () => void; // Optional callback when the popup is dismissed
}

const Popup: React.FC<PopupProps> = ({ title, message, duration = 3000, onDismiss }) => {
  const [show, setShow] = useState(true);

  // Close the popup after the specified duration
  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false);
      if (typeof onDismiss === 'function') {
        onDismiss();
      }
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onDismiss]);

  return show ? (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white p-5 mx-4 rounded-lg shadow-lg max-w-sm w-full border">
        <div className="flex items-center justify-center gap-2 mb-4">
           <span className="text-2xl text-red-500">🚨</span>
           <h3 className="text-lg font-semibold text-gray-900 m-0 text-center">{title}</h3>
           <span className="text-2xl text-red-500">🚨</span>
        </div>
        <p className="text-gray-700 text-base mb-4 whitespace-pre-line text-center font-normal font-sans">
           {message}
        </p>
        <div
          className="mb-6 w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-6 rounded-lg text-center font-semibold cursor-pointer hover:from-blue-600 hover:to-blue-700 shadow-lg transition-all duration-300"
          onClick={() => window.open('https://t.me/NRPAY8888', '_blank')}
        >
          Click here to join telegram
        </div>
        <div
          onClick={() => setShow(false)}
          className="w-full text-blue-600 py-2 px-4 text-center font-thin cursor-pointer"
        >
          Confirm
        </div>
      </div>
    </div>
  ) : null;
};

export default Popup;