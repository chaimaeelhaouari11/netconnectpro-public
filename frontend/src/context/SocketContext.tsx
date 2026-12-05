import React, { createContext, useContext } from 'react';

interface SocketContextType {
    socket: any | null;
    isConnected: boolean;
    onlineUsers: number[];
    typingUsers: { [key: number]: boolean };
    sendMessage: (receiverId: number, message: string) => void;
    sendTyping: (receiverId: number, isTyping: boolean) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    return (
        <SocketContext.Provider value={{
            socket: null,
            isConnected: false,
            onlineUsers: [],
            typingUsers: {},
            sendMessage: () => {},
            sendTyping: () => {}
        }}>
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => {
    const context = useContext(SocketContext);
    if (context === undefined) {
        throw new Error('useSocket must be used within a SocketProvider');
    }
    return context;
};
