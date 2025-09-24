import React, { useEffect, useState } from "react";

interface ToastProps {
    message: string;
    multiplier: string;
    amount: string;
    onClose: () => void;
    duration?: number;
}

const Toast: React.FC<ToastProps> = ({
    message,
    multiplier,
    amount,
    onClose,
    duration = 2000,
}) => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        setVisible(true);

        const timer = setTimeout(() => {
            setVisible(false);
        }, duration);

        return () => clearTimeout(timer);
    }, [duration]);

    useEffect(() => {
        if (!visible) {
            const cleanupTimer = setTimeout(() => {
                onClose();
            }, 500);

            return () => clearTimeout(cleanupTimer);
        }
    }, [visible, onClose]);


    return (
        <div
            style={{
                position: 'fixed',
                zIndex: 2000,
                backgroundColor: '#133505',
                border: '1px solid #4ea01f',
                left: '50%',
                transform: 'translateX(-50%)',
                transition: 'all 0.5s ease-in-out',
                top: visible ? '10px' : '0',
                opacity: visible ? 1 : 0,
                color: 'white',
                borderRadius: '9999px',
                boxShadow: '0 10px 15px rgba(0, 0, 0, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent:'center',
                padding: '4px 1rem',
                gap: '1rem',
            }}
        >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.875rem', color: 'gray' }}>{message}</span>
                <span style={{ fontSize: '22px', fontWeight: '500',lineHeight:'23px' }}>
                    {multiplier}
                </span>
            </div>
            <div
                style={{
                    backgroundColor: '#4EAF11',
                    padding: '3px 50px',
                    borderRadius: '9999px',
                    fontWeight: '600',
                    fontSize:'18px',
                    lineHeight: '22px'
                }}
            >
                Win INR
                <span style={{ display: 'block', lineHeight: '22px',fontSize:'20px' }}> {amount}</span>
            </div>
            <div style={{ color: 'gray',cursor:'pointer' }} onClick={onClose}>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" className="feather feather-x"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </div>
        </div>
    );
};

export default Toast;

