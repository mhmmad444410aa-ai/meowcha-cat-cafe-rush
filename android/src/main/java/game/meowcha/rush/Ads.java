package game.meowcha.rush;

import android.os.SystemClock;
import android.view.*;
import android.widget.*;
import android.webkit.JavascriptInterface;
import com.huawei.hms.ads.*;
import com.huawei.hms.ads.banner.BannerView;

final class Ads {
 private final Game game;
 private final LinearLayout root;
 private BannerView banner;
 private InterstitialAd ready, showing;
 private boolean resumed, dead, enabled, pending;
 private long last=-60000;
 Ads(Game g, LinearLayout layout){game=g;root=layout;}
 private AdParam request(){return new AdParam.Builder().setNonPersonalizedAd(1).build();}
 void enable(){
  if(enabled||dead)return;
  try{
   HwAds.init(game);
   enabled=true;
   banner=new BannerView(game);
   banner.setAdId("m3qbu0708m");
   banner.setBannerAdSize(BannerAdSize.BANNER_SIZE_320_50);
   banner.setVisibility(View.INVISIBLE);
   LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(dp(320),0);
   lp.gravity=Gravity.CENTER_HORIZONTAL;
   root.addView(banner,lp);
   banner.setAdListener(new AdListener(){
    public void onAdLoaded(){size(true);}
    public void onAdFailed(int code){size(false);}
   });
   banner.setBannerRefresh(60);
   banner.loadAd(request());
   preload();
  }catch(RuntimeException|LinkageError ignored){size(false);}
 }
 private int dp(int n){return Math.round(n*game.getResources().getDisplayMetrics().density);}
 private boolean filled;
 void layout(){size(filled);}
 private void size(boolean loaded){
  filled=loaded;
  if(dead||banner==null||banner.getParent()==null)return;
  boolean show=loaded&&root.getWidth()-root.getPaddingLeft()-root.getPaddingRight()>=dp(320);
  LinearLayout.LayoutParams lp=(LinearLayout.LayoutParams)banner.getLayoutParams();
  int height=show?dp(50):0;
  if(lp.height!=height){
   lp.height=height;lp.topMargin=show?dp(8):0;
   banner.setLayoutParams(lp);
   banner.setVisibility(show?View.VISIBLE:View.INVISIBLE);
  }
 }
 private void preload(){
  if(dead||!enabled||ready!=null||showing!=null)return;
  try{
   final InterstitialAd ad=new InterstitialAd(game);
   ready=ad;
   ad.setAdId("r4nlec1yvz");
   ad.setAdListener(new AdListener(){
    public void onAdClosed(){done(ad);}
    public void onAdFailed(int code){
     if(ready==ad)ready=null;
     else done(ad);
    }
   });
   ad.loadAd(request());
  }catch(RuntimeException|LinkageError ignored){ready=null;}
 }
 private void done(InterstitialAd ad){
  if(dead||showing!=ad)return;
  showing=null;
  resumeRound();
  preload();
 }
 private void resumeRound(){
  if(!dead&&pending&&resumed&&showing==null){
   pending=false;
   game.continueRound();
  }
 }
 @JavascriptInterface public void betweenRounds(){
  game.runOnUiThread(()->{
   if(dead||pending)return;
   pending=true;
   long now=SystemClock.elapsedRealtime();
   try{
    if(resumed&&ready!=null&&now-last>=60000&&ready.isLoaded()){
     last=now;
     showing=ready;ready=null;
     final InterstitialAd current=showing;
     root.postDelayed(()->{
      if(!dead&&showing==current&&resumed&&game.hasWindowFocus())done(current);
     },6000);
     showing.show(game);
     return;
    }
   }catch(RuntimeException|LinkageError ignored){showing=null;ready=null;}
   resumeRound();
   preload();
  });
 }
 void resume(){
  resumed=true;
  if(showing!=null){
   final InterstitialAd current=showing;
   root.postDelayed(()->{if(!dead&&resumed&&game.hasWindowFocus())done(current);},1200);
  }
  if(banner!=null)banner.resume();
  resumeRound();
 }
 void pause(){resumed=false;if(banner!=null)banner.pause();}
 void destroy(){dead=true;if(banner!=null)banner.destroy();ready=showing=null;}
}
