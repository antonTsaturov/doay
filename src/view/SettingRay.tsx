import { useState, useEffect } from 'react'
import {
    Box, Card, Divider, Stack, Typography, Switch, Slider, Tooltip, TextField,
    FormControl, FormControlLabel, Checkbox, Select, MenuItem, SelectChangeEvent
} from '@mui/material'
import HelpIcon from '@mui/icons-material/Help'

import { validateIp, validatePort } from '../util/util.ts'
import { checkPortAvailable, readAppConfig, saveAppConfig, readRayCommonConfig, readRayConfig } from '../util/invoke.ts'
import {
    saveRayLogLevel, saveRayStatsEnable, saveRayStatsPort,
    saveRayHost, saveRaySocksPort, saveRayHttpPort,
    saveRaySocksEnable, saveRayHttpEnable,
    saveRaySocksUdp,
    saveRaySocksSniffing, saveRaySocksDestOverride,
    saveRayOutboundsMux, saveRayOutboundsConcurrency
} from "../util/ray.ts"
import { DEFAULT_APP_CONFIG, DEFAULT_RAY_COMMON_CONFIG } from "../util/config.ts"
import { useDebounce } from "../hook/useDebounce.ts"
import { useTranslation } from 'react-i18next'


export default () => {

    const { t } = useTranslation()

    const [config, setConfig] = useState<AppConfig>(DEFAULT_APP_CONFIG)
    const [rayCommonConfig, setRayCommonConfig] = useState<RayCommonConfig>(DEFAULT_RAY_COMMON_CONFIG)
    const loadConfig = useDebounce(async () => {
        const newConfig = await readAppConfig()
        if (newConfig) setConfig({...DEFAULT_APP_CONFIG, ...newConfig})

        const newRayCommonConfig = await readRayCommonConfig()
        if (newRayCommonConfig) setRayCommonConfig({...DEFAULT_RAY_COMMON_CONFIG, ...newRayCommonConfig})
    }, 100)
    useEffect(loadConfig, [])

    const handleRayLogLevel = async (event: SelectChangeEvent) => {
        const value = event.target.value as RayCommonConfig['ray_log_level']
        const newConf = {...rayCommonConfig, ray_log_level: value}
        setRayCommonConfig(newConf)
        await saveRayLogLevel(value, newConf)
    }

    const handleRayStatsEnable = async (value: boolean) => {
        const newConf = {...rayCommonConfig, stats_enable: value}
        setRayCommonConfig(newConf)
        await saveRayStatsEnable(value, newConf)
    }

    const [rayStatsPortError, setRayStatsPortError] = useState(false)
    const [rayStatsPortErrorText, setRayStatsPortErrorText] = useState('')
    const saveRayStatsPortDebounce = useDebounce(async (value: number, rayCommonConfig: RayCommonConfig) => {
        let rayConfig = await readRayConfig()
        if (rayConfig?.stats_port !== value) {
            const ok = await checkPortAvailable(value)
            setRayStatsPortError(!ok)
            !ok && setRayStatsPortErrorText(`${t('settings.local_port_unavailable')}`)
            if (ok) {
                setRayStatsPortErrorText('')
                if (value) await saveRayStatsPort(rayConfig, rayCommonConfig)
            }
        }
    }, 1500)
    const handleRayStatsPort = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = Number(event.target.value) || 0
        const newConf = {...rayCommonConfig, stats_port: value || ""} as RayCommonConfig
        setRayCommonConfig(newConf)

        setRayStatsPortErrorText('')
        const ok = validatePort(value)
        setRayStatsPortError(!ok)
        !ok && setRayStatsPortErrorText(t('settings.enter_valid_port_number'))
        if (ok) saveRayStatsPortDebounce(value, newConf)
    }

    // ================================== ray host & port ==================================
    const [rayIpError, setRayIpError] = useState(false)
    const [raySocksPortError, setRaySocksPortError] = useState(false)
    const [raySocksPortErrorText, setRaySocksPortErrorText] = useState('')
    const [rayHttpPortError, setRayHttpPortError] = useState(false)
    const [rayHttpPortErrorText, setRayHttpPortErrorText] = useState('')

    const saveRayHostDebounce = useDebounce(async (value: string) => {
        let c = await readAppConfig()
        if (c?.ray_host !== value) {
            setConfig(prevConfig => ({...prevConfig, ray_host: value}))
            await saveAppConfig('set_ray_host', value)
            await saveRayHost(value)
        }
    }, 1000)
    const handleRayHost = (value: string) => {
        value = value.trim()
        setConfig(prevConfig => ({...prevConfig, ray_host: value}))
        const ok = validateIp(value)
        setRayIpError(!ok)
        if (ok) saveRayHostDebounce(value)
    }

    const saveRaySocksPortDebounce = useDebounce(async (value: number) => {
        let c = await readAppConfig()
        if (c?.ray_socks_port !== value) {
            const ok = await checkPortAvailable(value)
            setRaySocksPortError(!ok)
            !ok && setRaySocksPortErrorText(`${t('settings.local_port_unavailable')}`)
            if (ok) {
                setRaySocksPortErrorText('')
                setConfig(prevConfig => ({...prevConfig, ray_socks_port: value}))
                await saveAppConfig('set_ray_socks_port', value)
                await saveRaySocksPort(value)
            }
        }
    }, 1500)
    const handleRaySocksPort = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = Number(event.target.value) || 0
        setConfig(prevConfig => ({...prevConfig, ray_socks_port: value || ""}))
        setRaySocksPortErrorText('')
        const ok = validatePort(value)
        setRaySocksPortError(!ok)
        !ok && setRaySocksPortErrorText(`${t('settings.enter_valid_port_number')}`)
        if (ok) saveRaySocksPortDebounce(value)
    }

    const saveRayHttpPortDebounce = useDebounce(async (value: number) => {
        let c = await readAppConfig()
        if (c?.ray_http_port !== value) {
            const ok = await checkPortAvailable(value)
            setRayHttpPortError(!ok)
            !ok && setRayHttpPortErrorText(`${t('settings.local_port_unavailable')}`)
            if (ok) {
                setRayHttpPortErrorText('')
                setConfig(prevConfig => ({...prevConfig, ray_http_port: value}))
                await saveAppConfig('set_ray_http_port', value)
                await saveRayHttpPort(value)
            }
        }
    }, 1500)
    const handleRayHttpPort = (event: React.ChangeEvent<HTMLInputElement>) => {
        const value = Number(event.target.value) || 0
        setConfig(prevConfig => ({...prevConfig, ray_http_port: value || ""}))
        setRayHttpPortErrorText('')
        const ok = validatePort(value)
        setRayHttpPortError(!ok)
        !ok && setRayHttpPortErrorText(`${t('settings.enter_valid_port_number')}`)
        if (ok) saveRayHttpPortDebounce(value)
    }

    // ================================== ray socks & http ==================================
    const handleRaySocksEnabled = async (value: boolean) => {
        const newConf = {...rayCommonConfig, socks_enable: value}
        setRayCommonConfig(newConf)
        await saveRaySocksEnable(value, config, newConf)
    }

    const handleRayHttpEnabled = async (value: boolean) => {
        const newConf = {...rayCommonConfig, http_enable: value}
        setRayCommonConfig(newConf)
        await saveRayHttpEnable(value, config, newConf)
    }

    // ================================== ray socks more ==================================
    const handleRaySocksUdp = async (value: boolean) => {
        const newConf = {...rayCommonConfig, socks_udp: value}
        setRayCommonConfig(newConf)
        await saveRaySocksUdp(value, newConf)
    }

    const handleRaySocksSniffing = async (value: boolean) => {
        const newConf = {...rayCommonConfig, socks_sniffing: value}
        setRayCommonConfig(newConf)
        await saveRaySocksSniffing(value, newConf)
    }

    const handleDestOverride = async (option: "http" | "tls" | "quic" | "fakedns" | "fakedns+others") => {
        const oldValue = rayCommonConfig.socks_sniffing_dest_override
        const newValue = oldValue.includes(option) ? oldValue.filter(item => item !== option) : [...oldValue, option]
        const newConf = {...rayCommonConfig, socks_sniffing_dest_override: newValue}
        setRayCommonConfig(newConf)
        await saveRaySocksDestOverride(newValue, newConf)
    }

    const handleRayOutboundsMux = async (value: boolean) => {
        const newConf = {...rayCommonConfig, outbounds_mux: value}
        setRayCommonConfig(newConf)
        await saveRayOutboundsMux(value, newConf)
    }

    const saveRayOutboundsConcurrencyDebounce = useDebounce(async (value: number, updatedConfig: RayCommonConfig) => {
        await saveRayOutboundsConcurrency(value, updatedConfig)
    }, 1000)
    const handleRayOutboundsConcurrency = async (value: number) => {
        const newConf = {...rayCommonConfig, outbounds_concurrency: value}
        setRayCommonConfig(newConf)
        saveRayOutboundsConcurrencyDebounce(value, newConf)
    }

    const destOverride = rayCommonConfig.socks_sniffing_dest_override
    return (
        <Card>
            <div className="flex-between p2">
                <Typography variant="body1">{t('settings.ray_log_level')}</Typography>
                <FormControl sx={{minWidth: 120}} size="small">
                    <Select value={rayCommonConfig.ray_log_level} onChange={handleRayLogLevel}>
                        <MenuItem value="none">{t('settings.none')}</MenuItem>
                        <MenuItem value="error">{t('settings.error')}</MenuItem>
                        <MenuItem value="warning">{t('settings.warn')}</MenuItem>
                        <MenuItem value="info">{t('settings.info')}</MenuItem>
                        <MenuItem value="debug">{t('settings.debug')}</MenuItem>
                    </Select>
                </FormControl>
            </div>
            <Divider/>
            <div className="flex-between p1">
                <Typography variant="body1" sx={{pl: 1}}>{t('settings.traffic_stat')}</Typography>
                <Switch checked={rayCommonConfig.stats_enable} onChange={e => handleRayStatsEnable(e.target.checked)}/>
            </div>
            {rayCommonConfig.stats_enable && (
                <Stack direction="row" sx={{p: 2, pt: 0}}>
                    <TextField
                        fullWidth
                        label={t('settings.api_port')}
                        variant="standard"
                        value={rayCommonConfig.stats_port}
                        onChange={handleRayStatsPort}
                        error={rayStatsPortError}
                        helperText={rayStatsPortErrorText}
                    />
                </Stack>
            )}
            <Divider/>
            <Stack direction="row" spacing={2} sx={{p: 2}}>
                <TextField
                    label={t('settings.local_adress')}
                    variant="standard"
                    value={config.ray_host}
                    onChange={e => handleRayHost(e.target.value)} 
                    error={rayIpError}
                    helperText={`${rayIpError ? t('settings.enter_valid_ip') : ""}`}
                    sx={{flex: 'auto'}}
                />
            </Stack>
            <Stack direction="row" spacing={2} sx={{p: 2, pt: 0}}>
                <TextField
                    label={t('settings.socks_port')}
                    variant="standard"
                    value={config.ray_socks_port}
                    onChange={handleRaySocksPort}
                    error={raySocksPortError}
                    helperText={raySocksPortErrorText}
                    sx={{flex: 1}}
                />
                <TextField
                    label={t('settings.http_port')}
                    variant="standard"
                    value={config.ray_http_port}
                    onChange={handleRayHttpPort}
                    error={rayHttpPortError}
                    helperText={rayHttpPortErrorText}
                    sx={{flex: 1}}
                />
            </Stack>
            <Divider/>
            <div className="flex-between p1">
                <Typography variant="body1" sx={{pl: 1}}>{t('settings.socks_service')}</Typography>
                <Switch disabled checked={rayCommonConfig.socks_enable} onChange={e => handleRaySocksEnabled(e.target.checked)}/>
            </div>
            <Divider/>
            <div className="flex-between p1">
                <Typography variant="body1" sx={{pl: 1}}>{t('settings.http_service')}</Typography>
                <Switch checked={rayCommonConfig.http_enable} onChange={e => handleRayHttpEnabled(e.target.checked)}/>
            </div>
            {rayCommonConfig.socks_enable && (<>
                <Divider/>
                <div className="flex-between p1">
                    <Typography variant="body1" sx={{pl: 1}}>{t('settings.udp_protocol')}</Typography>
                    <Switch checked={rayCommonConfig.socks_udp} onChange={e => handleRaySocksUdp(e.target.checked)}/>
                </div>
                <Divider/>
                <div className="flex-between p1">
                    <Typography variant="body1" sx={{pl: 1}}>{t('settings.sniffing')}</Typography>
                    <Switch checked={rayCommonConfig.socks_sniffing} onChange={e => handleRaySocksSniffing(e.target.checked)}/>
                </div>
                {rayCommonConfig.socks_sniffing && (<>
                    <Divider/>
                    <Stack spacing={2} sx={{p: 2}}>
                        <Typography variant="body1">{t('settings.detection_type')}</Typography>
                        <Stack direction="row" spacing={1} sx={{justifyContent: "flex-start", alignItems: "center"}}>
                            <FormControlLabel
                                control={<Checkbox
                                    checked={destOverride.includes("http")}
                                    onChange={() => handleDestOverride("http")}/>}
                                label="HTTP"
                            />
                            <FormControlLabel
                                control={<Checkbox
                                    checked={destOverride.includes("tls")}
                                    onChange={() => handleDestOverride("tls")}/>}
                                label="TLS"
                            />
                            <FormControlLabel
                                control={<Checkbox
                                    checked={destOverride.includes("quic")}
                                    onChange={() => handleDestOverride("quic")}/>}
                                label="QUIC"
                            />
                            <FormControlLabel
                                control={<Checkbox
                                    checked={destOverride.includes("fakedns")}
                                    onChange={() => handleDestOverride("fakedns")}/>}
                                label="FakeDNS"
                            />
                            <FormControlLabel
                                control={<Checkbox
                                    checked={destOverride.includes("fakedns+others")}
                                    onChange={() => handleDestOverride("fakedns+others")}/>}
                                label="FakeDNS+Others"
                            />
                        </Stack>
                    </Stack>
                </>)}
            </>)}

            <Divider/>
            <div className="flex-between p1">
                <div className="flex-center-gap1">
                    <Typography variant="body1" sx={{pl: 1}}>{t('settings.mux_protocol')}</Typography>
                    <Tooltip arrow title={t('settings.mux_protocol_tooltip')} placement="right">
                        <HelpIcon fontSize="small" sx={{color: 'text.secondary'}}/>
                    </Tooltip>
                </div>
                <Switch checked={rayCommonConfig.outbounds_mux} onChange={e => handleRayOutboundsMux(e.target.checked)}/>
            </div>
            {rayCommonConfig.outbounds_mux && (<>
                <Divider/>
                <Stack sx={{p: 2}}>
                    <Typography variant="body2">{t('settings.concurrency')}</Typography>
                    <Box sx={{p: '15px 10px 0'}}>
                        <Slider value={rayCommonConfig.outbounds_concurrency}
                                onChange={(_, value) => handleRayOutboundsConcurrency(value)}
                                min={1} max={128} aria-label="Concurrency" valueLabelDisplay="auto"/>
                    </Box>
                </Stack>
            </>)}
        </Card>
    )
}
