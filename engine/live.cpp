// One private model instance per Web Worker. The CLI is not used in the browser.
// All economic logic, pricing paths, random streams and accounting are unchanged.
#define main unused_native_cli
#include "valuation.cpp"
#undef main
#include "output.hpp"
namespace {
    Totals sum; OutputSeries output; double macro[Q][118];
    Options opts;
    unsigned cursor = 0;
    bool ready = false;
}
extern "C" {
    void reset(int economy, int policy, double gridPct, double factoryPct, double ratePoints) {
        if (!ready) { initialize(); baselineMarket(); ready=true; }
        replay=economy;
        mode=policy;
        sensitivity=0;
        for (int t=0;t<Q;++t) {
            shocks[t] = Intervention{};
            shocks[t].grid = gridPct/100.;
            for(double &v: shocks[t].supply) v = factoryPct/100.;
            shocks[t].credit = ratePoints/100.;
        }
        cursor=0;output=OutputSeries{};for(auto& row:macro) for(auto& v:row)v=0.;
        sum=Totals{};
    }
    int advance(int n) {
        for(int i=0;i<n;++i) {
            U key=8112026ULL+((U(cursor++)<<32)*0x9e3779b97f4a7c15ULL);
            sum.addGroup(key,opts);output.addHistory();
            for(int t=0;t<Q;t++){
              World& w=histories[t];
              for(int j=0;j<NV;j++)macro[t][j]+=w.z[j];
              for(int j=0;j<7;j++){double f=t<4?g0[j]:mix(g1[j],trend[j],(t-7)/28.);
                macro[t][NV+j]+=f+w.b[j].growth;}
              macro[t][114]+=w.actual;macro[t][115]+=100*w.policyRate;macro[t][116]+=w.credit;macro[t][117]+=w.results.increment;
            }
        }
        return sum.fails || !isfinite(sum.total.s[0]) ? -1 : cursor*J;
    }
    double result(int idx) { return sum.total.s[idx]/sum.w; }
    double annual(int y,int idx) { return sum.total.a[y][idx]/sum.w; }
    double output_index(int y){return output.index[y]/cursor;}
    double series(int t,int j){return macro[t][j]/cursor;}
    double sampling_error() { return sqrt(pos(sum.sqMean/cursor-sq(result(0)))/(cursor-1)); }
}
