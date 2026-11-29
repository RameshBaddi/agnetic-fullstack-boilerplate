"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { motion } from "motion/react";
import { BookOpen, Moon, Play, Sun } from "lucide-react";

import { Button } from "@/web-ui/components/ui/button";

export function Hero() {
    const { theme, setTheme, systemTheme } = useTheme();

    const isDark =
        theme === "dark" || (theme === "system" && systemTheme === "dark");

    const toggleTheme = React.useCallback(() => {
        setTheme(isDark ? "light" : "dark");
    }, [isDark, setTheme]);

    return (
        <section
            className="relative w-full min-h-[90vh] flex flex-col items-center justify-center overflow-hidden bg-background px-6 pt-12 pb-20"
        >
            {/* Quiet theme toggle — the only UI chrome in the tile */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="absolute top-8 left-1/2 -translate-x-1/2 z-10"
            >
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleTheme}
                    aria-label={
                        isDark ? "Switch to light mode" : "Switch to dark mode"
                    }
                    className="rounded-full px-3 py-1.5 text-xs font-medium"
                >
                    {isDark ? (
                        <Sun className="h-4 w-4" />
                    ) : (
                        <Moon className="h-4 w-4" />
                    )}
                    <span className="ml-1.5">
                        {isDark ? "Light mode" : "Dark mode"}
                    </span>
                </Button>
            </motion.div>

            <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="max-w-[980px] w-full text-center"
            >
                <motion.h1
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        delay: 0.15,
                        duration: 0.55,
                        ease: "easeOut",
                    }}
                    className="mb-6 text-[56px] font-semibold leading-[1.07] tracking-[-0.28px] @(max-width:1067px):text-[40px] @(max-width:1067px):leading-[1.10] @(max-width:1067px):tracking-[0] @(max-width:639px):text-[34px] @(max-width:418px):text-[28px] @(max-width:418px):leading-[1.10] text-foreground"
                    style={{
                        fontFamily:
                            "SF Pro Display, system-ui, -apple-system, sans-serif",
                    }}
                >
                    Ship <span className="text-primary">full-stack</span>, faster.
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        delay: 0.25,
                        duration: 0.55,
                        ease: "easeOut",
                    }}
                    className="mb-10 max-w-[64ch] mx-auto text-[17px] font-normal leading-[1.47] tracking-[-0.374px] text-muted-foreground"
                >
                    Next.js App Router, Tailwind CSS v4, Prisma 7, Better Auth, and motion —
                    production-ready for the web, with a mobile-aware REST API underneath.
                </motion.p>

                <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        delay: 0.35,
                        duration: 0.55,
                        ease: "easeOut",
                    }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6"
                >
                    <Button
                        variant="storeHero"
                        className="w-full sm:w-auto rounded-full h-auto px-[28px] py-[14px] focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        Get started
                        <Play className="ml-3 h-5 w-5" />
                    </Button>
                    <Button
                        variant="outline"
                        className="w-full sm:w-auto rounded-full border-primary px-[22px] py-[11px] h-auto text-[17px] font-medium hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary"
                    >
                        Docs
                        <BookOpen className="ml-3 h-5 w-5" />
                    </Button>
                </motion.div>
            </motion.div>
        </section>
    );
}
